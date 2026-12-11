import { type CallableRequest } from "firebase-functions/v2/https";
import { type Department } from "./domain.js";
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
export declare function requireAuthenticated(request: CallableRequest<unknown>): AuthenticatedActor;
export declare function requireStaff(request: CallableRequest<unknown>): Promise<StaffActor>;
export declare function assertDepartmentAccess(actor: StaffActor, department: Department): void;
