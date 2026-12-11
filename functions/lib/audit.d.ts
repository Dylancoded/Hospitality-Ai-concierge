import type { AuthenticatedActor } from "./auth.js";
export declare function writeAuditEvent(input: {
    actor: AuthenticatedActor;
    action: string;
    targetType: "brief" | "order" | "conversation" | "staff" | "email";
    targetId: string;
    department?: string;
    metadata?: Record<string, unknown>;
}): Promise<void>;
