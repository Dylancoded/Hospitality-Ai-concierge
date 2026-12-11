import { type CallableRequest } from "firebase-functions/v2/https";
export declare function claimManagerAccessHandler(request: CallableRequest<unknown>): Promise<{
    profile: {
        uid: string;
        email: string;
        displayName: string;
        role: string;
        departments: ("consulting" | "catering" | "tours" | "events" | "reservations")[];
        active: boolean;
        createdAt: number;
        updatedAt: number;
        createdByUid: string;
    };
    refreshTokenRequired: boolean;
}>;
export declare function getStaffContextHandler(request: CallableRequest<unknown>): Promise<{
    staff: import("./auth.js").StaffActor;
}>;
export declare function listStaffProfilesHandler(request: CallableRequest<unknown>): Promise<{
    staff: {
        id: string;
    }[];
}>;
export declare function upsertStaffProfileHandler(request: CallableRequest<unknown>): Promise<{
    profile: {
        uid: string;
        email: string;
        displayName: string;
        role: "manager" | "staff";
        departments: ("consulting" | "catering" | "tours" | "events" | "reservations")[];
        active: boolean;
        createdAt: any;
        updatedAt: number;
        createdByUid: any;
        updatedByUid: string;
    };
    created: boolean;
    inviteQueued: boolean;
    refreshTokenRequired: boolean;
}>;
