import { getFirestore } from "firebase-admin/firestore";
export async function writeAuditEvent(input) {
    const now = Date.now();
    await getFirestore().collection("staffAuditEvents").add({
        actorUid: input.actor.uid,
        actorEmail: input.actor.email,
        actorName: input.actor.name,
        action: input.action,
        targetType: input.targetType,
        targetId: input.targetId,
        department: input.department ?? null,
        metadata: input.metadata ?? {},
        createdAt: now,
    });
}
//# sourceMappingURL=audit.js.map