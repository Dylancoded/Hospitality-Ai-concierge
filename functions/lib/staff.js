import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { defineString } from "firebase-functions/params";
import { HttpsError } from "firebase-functions/v2/https";
import { z } from "zod";
import { requireAuthenticated, requireStaff } from "./auth.js";
import { writeAuditEvent } from "./audit.js";
import { DEPARTMENTS, departmentSchema } from "./domain.js";
import { queueEmailDispatch } from "./email.js";
import { parseInput } from "./errors.js";
const bootstrapManagerEmail = defineString("BOOTSTRAP_MANAGER_EMAIL", { default: "" });
const upsertStaffSchema = z.object({
    email: z.string().trim().email().max(320),
    displayName: z.string().trim().min(2).max(160),
    role: z.enum(["manager", "staff"]),
    departments: z.array(departmentSchema).max(DEPARTMENTS.length).default([]),
    active: z.boolean().default(true),
    sendInvite: z.boolean().default(false),
});
async function requireManager(request) {
    const actor = await requireStaff(request);
    if (actor.role !== "manager") {
        throw new HttpsError("permission-denied", "Only a BTD manager can manage staff access.");
    }
    return actor;
}
export async function claimManagerAccessHandler(request) {
    const actor = requireAuthenticated(request);
    const configuredEmail = bootstrapManagerEmail.value().trim().toLowerCase();
    if (!configuredEmail) {
        throw new HttpsError("failed-precondition", "The first manager email has not been configured for Firebase Functions.");
    }
    if (!actor.email || actor.email.toLowerCase() !== configuredEmail) {
        throw new HttpsError("permission-denied", "This account is not the configured first BTD manager.");
    }
    const now = Date.now();
    const profile = {
        uid: actor.uid,
        email: actor.email,
        displayName: actor.name,
        role: "manager",
        departments: [...DEPARTMENTS],
        active: true,
        createdAt: now,
        updatedAt: now,
        createdByUid: actor.uid,
    };
    await getFirestore().collection("staffProfiles").doc(actor.uid).set(profile, { merge: true });
    const auth = getAuth();
    const firebaseUser = await auth.getUser(actor.uid);
    await auth.setCustomUserClaims(actor.uid, {
        ...(firebaseUser.customClaims ?? {}),
        staff: true,
        manager: true,
    });
    await writeAuditEvent({
        actor,
        action: "staff.manager_claimed",
        targetType: "staff",
        targetId: actor.uid,
    });
    return { profile, refreshTokenRequired: true };
}
export async function getStaffContextHandler(request) {
    const actor = await requireStaff(request);
    return { staff: actor };
}
export async function listStaffProfilesHandler(request) {
    await requireManager(request);
    const snapshot = await getFirestore().collection("staffProfiles").orderBy("displayName", "asc").limit(200).get();
    return { staff: snapshot.docs.map(document => ({ id: document.id, ...document.data() })) };
}
export async function upsertStaffProfileHandler(request) {
    const actor = await requireManager(request);
    const input = parseInput(upsertStaffSchema, request.data);
    if (input.role === "staff" && input.departments.length === 0) {
        throw new HttpsError("invalid-argument", "Assign at least one department to a staff account.");
    }
    const auth = getAuth();
    let firebaseUser;
    let created = false;
    try {
        firebaseUser = await auth.getUserByEmail(input.email);
    }
    catch (error) {
        if (error.code !== "auth/user-not-found")
            throw error;
        firebaseUser = await auth.createUser({
            email: input.email,
            displayName: input.displayName,
            emailVerified: false,
            disabled: !input.active,
        });
        created = true;
    }
    if (firebaseUser.displayName !== input.displayName || firebaseUser.disabled === input.active) {
        firebaseUser = await auth.updateUser(firebaseUser.uid, {
            displayName: input.displayName,
            disabled: !input.active,
        });
    }
    await auth.setCustomUserClaims(firebaseUser.uid, {
        ...(firebaseUser.customClaims ?? {}),
        staff: input.active,
        manager: input.active && input.role === "manager",
    });
    const profileRef = getFirestore().collection("staffProfiles").doc(firebaseUser.uid);
    const existing = await profileRef.get();
    const now = Date.now();
    const profile = {
        uid: firebaseUser.uid,
        email: input.email.toLowerCase(),
        displayName: input.displayName,
        role: input.role,
        departments: input.role === "manager" ? [...DEPARTMENTS] : input.departments,
        active: input.active,
        createdAt: existing.exists ? existing.data()?.createdAt ?? now : now,
        updatedAt: now,
        createdByUid: existing.exists ? existing.data()?.createdByUid ?? actor.uid : actor.uid,
        updatedByUid: actor.uid,
    };
    await profileRef.set(profile, { merge: true });
    let inviteQueued = false;
    if (input.sendInvite && input.active) {
        const resetLink = await auth.generatePasswordResetLink(input.email);
        inviteQueued = await queueEmailDispatch({
            id: `staff-invite-${firebaseUser.uid}-${now}`,
            to: input.email,
            subject: "Your BTD staff platform access",
            text: `Hello ${input.displayName},\n\nYou have been granted access to the BTD Hospitality Experiences staff platform. Set your password securely using this one-time Firebase link:\n\n${resetLink}\n\nAfter setting your password, sign in with ${input.email}.`,
            category: "operational",
            requestedByUid: actor.uid,
        });
    }
    await writeAuditEvent({
        actor,
        action: created ? "staff.created" : "staff.updated",
        targetType: "staff",
        targetId: firebaseUser.uid,
        metadata: {
            role: input.role,
            departments: profile.departments,
            active: input.active,
            inviteQueued,
        },
    });
    return { profile, created, inviteQueued, refreshTokenRequired: true };
}
//# sourceMappingURL=staff.js.map