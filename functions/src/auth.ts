import { getFirestore } from "firebase-admin/firestore";
import { HttpsError, type CallableRequest } from "firebase-functions/v2/https";
import { DEPARTMENTS, type Department } from "./domain.js";

export type StaffRole = "manager" | "staff";

export type AuthenticatedActor = {
  uid: string;
  email: string | null;
  name: string;
};

export type StaffActor = AuthenticatedActor & {
  role: StaffRole;
  departments: Department[];
};

type StaffProfile = {
  active?: unknown;
  role?: unknown;
  departments?: unknown;
  displayName?: unknown;
};

export function requireAuthenticated(request: CallableRequest<unknown>): AuthenticatedActor {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Sign in with your BTD account to continue.");
  }

  return {
    uid: request.auth.uid,
    email: typeof request.auth.token.email === "string" ? request.auth.token.email : null,
    name:
      typeof request.auth.token.name === "string"
        ? request.auth.token.name
        : typeof request.auth.token.email === "string"
          ? request.auth.token.email
          : "BTD user",
  };
}

export async function requireStaff(request: CallableRequest<unknown>): Promise<StaffActor> {
  const actor = requireAuthenticated(request);
  const tokenIsManager = request.auth?.token.admin === true || request.auth?.token.manager === true;
  const snapshot = await getFirestore().collection("staffProfiles").doc(actor.uid).get();
  const profile = snapshot.exists ? snapshot.data() as StaffProfile : null;

  if (tokenIsManager) {
    return { ...actor, role: "manager", departments: [...DEPARTMENTS] };
  }

  if (!profile || profile.active !== true) {
    throw new HttpsError("permission-denied", "Your account does not have active BTD staff access.");
  }

  const role: StaffRole = profile.role === "manager" ? "manager" : "staff";
  const departments = Array.isArray(profile.departments)
    ? profile.departments.filter((value): value is Department =>
        typeof value === "string" && DEPARTMENTS.includes(value as Department))
    : [];

  if (role === "staff" && departments.length === 0) {
    throw new HttpsError("permission-denied", "No BTD department has been assigned to this account.");
  }

  return {
    ...actor,
    name: typeof profile.displayName === "string" && profile.displayName.trim()
      ? profile.displayName.trim()
      : actor.name,
    role,
    departments: role === "manager" ? [...DEPARTMENTS] : departments,
  };
}

export function assertDepartmentAccess(actor: StaffActor, department: Department): void {
  if (actor.role === "manager" || actor.departments.includes(department)) return;
  throw new HttpsError("permission-denied", "You do not have access to this BTD department.");
}
