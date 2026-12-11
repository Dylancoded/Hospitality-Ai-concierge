import { getFirestore } from "firebase-admin/firestore";
import type { AuthenticatedActor } from "./auth.js";

export async function writeAuditEvent(input: {
  actor: AuthenticatedActor;
  action: string;
  targetType: "brief" | "order" | "conversation" | "staff" | "email";
  targetId: string;
  department?: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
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
