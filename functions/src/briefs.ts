import { getFirestore, Timestamp } from "firebase-admin/firestore";
import { randomUUID } from "node:crypto";
import { HttpsError, type CallableRequest } from "firebase-functions/v2/https";
import { assertDepartmentAccess, requireAuthenticated, requireStaff } from "./auth.js";
import { writeAuditEvent } from "./audit.js";
import {
  createBriefSchema,
  departmentForService,
  listBriefsSchema,
  updateBriefSchema,
  submitConciergeQuoteSchema,
  type Department,
} from "./domain.js";
import { parseInput } from "./errors.js";
import { queueBriefAlert, queueQuotationEmail } from "./email.js";

const BRIEFS = "conciergeRequests";

function documentData<T extends Record<string, unknown>>(id: string, data: T): { id: string } & T {
  return { id, ...data };
}

export async function createBriefHandler(request: CallableRequest<unknown>) {
  const actor = requireAuthenticated(request);
  const input = parseInput(createBriefSchema, request.data);
  const firestore = getFirestore();
  const key = `${actor.uid}:${input.idempotencyKey}`;
  const idempotencyRef = firestore.collection("apiIdempotency").doc(key.replaceAll("/", "_"));
  const briefRef = firestore.collection(BRIEFS).doc();

  const result = await firestore.runTransaction(async transaction => {
    const existing = await transaction.get(idempotencyRef);
    if (existing.exists) {
      const briefId = String(existing.data()?.briefId ?? "");
      const briefSnapshot = await transaction.get(firestore.collection(BRIEFS).doc(briefId));
      if (briefSnapshot.exists) return documentData(briefSnapshot.id, briefSnapshot.data() ?? {});
    }

    const now = Date.now();
    const department = departmentForService(input.intake.serviceType);
    const brief = {
      ownerOpenId: actor.uid,
      status: "new",
      customer: input.customer,
      intake: input.intake,
      conversation: input.conversation,
      additionalComments: input.additionalComments,
      teamNotes: "",
      quotation: null,
      travellers: input.travellers,
      assignedDepartment: department,
      assignedToUid: null,
      assignedToName: null,
      priority: "normal",
      orderId: null,
      source: "firebase_functions",
      version: 1,
      submittedAt: now,
      updatedAt: now,
    };

    transaction.create(briefRef, brief);
    transaction.create(idempotencyRef, {
      ownerUid: actor.uid,
      scope: "createBrief",
      briefId: briefRef.id,
      createdAt: now,
    });
    return documentData(briefRef.id, brief);
  });

  const emailQueued = await queueBriefAlert({
    briefId: String(result.id),
    department: String(result.assignedDepartment) as Department,
    customerName: input.customer.name,
    customerEmail: input.customer.email,
    customerPhone: input.customer.phone,
    serviceType: input.intake.serviceType,
    destination: input.intake.destination,
    travelDates: input.intake.travelDates,
    budget: input.intake.budget,
    specialRequirements: input.intake.specialRequirements,
    requestedByUid: actor.uid,
  });
  return { brief: result, emailQueued };
}

export async function submitContactBriefHandler(request: CallableRequest<unknown>) {
  return submitPublicBriefHandler(request, "contact_form", "submitContactBrief");
}

export async function submitConciergeBriefHandler(request: CallableRequest<unknown>) {
  return submitPublicBriefHandler(request, "concierge", "submitConciergeBrief");
}

async function submitPublicBriefHandler(
  request: CallableRequest<unknown>,
  source: "contact_form" | "concierge",
  scope: "submitContactBrief" | "submitConciergeBrief",
) {
  const input = parseInput(createBriefSchema, request.data);
  const firestore = getFirestore();
  const idempotencyPrefix = source === "contact_form" ? "contact" : "concierge";
  const idempotencyRef = firestore
    .collection("apiIdempotency")
    .doc(`${idempotencyPrefix}_${input.idempotencyKey.replaceAll("/", "_")}`);
  const briefRef = firestore.collection(BRIEFS).doc();
  const ownerOpenId = request.auth?.uid ?? "";

  const brief = await firestore.runTransaction(async transaction => {
    const existing = await transaction.get(idempotencyRef);
    if (existing.exists) {
      const briefId = String(existing.data()?.briefId ?? "");
      const briefSnapshot = await transaction.get(firestore.collection(BRIEFS).doc(briefId));
      if (briefSnapshot.exists) return documentData(briefSnapshot.id, briefSnapshot.data() ?? {});
    }

    const now = Date.now();
    const department = departmentForService(input.intake.serviceType);
    const newBrief = {
      ownerOpenId,
      status: "new",
      customer: input.customer,
      intake: input.intake,
      conversation: input.conversation,
      additionalComments: input.additionalComments,
      teamNotes: "",
      quotation: null,
      travellers: input.travellers,
      assignedDepartment: department,
      assignedToUid: null,
      assignedToName: null,
      priority: "normal",
      orderId: null,
      source,
      version: 1,
      submittedAt: now,
      updatedAt: now,
    };
    const publicBrief = {
      userId: ownerOpenId || null,
      isGuest: !ownerOpenId,
      liveBrief: {
        serviceType: input.intake.serviceType,
        destination: input.intake.destination,
        dates: input.intake.travelDates,
        pax: input.intake.groupDetails,
        budget: input.intake.budget,
        transportation: input.intake.transport,
        activities: input.intake.activities,
        customerName: input.customer.name,
        email: input.customer.email,
        phone: input.customer.phone,
      },
      intake: input.intake,
      additionalComments: input.additionalComments,
      submittedAt: Timestamp.fromMillis(now),
    };

    transaction.create(briefRef, newBrief);
    transaction.create(firestore.collection("briefs").doc(briefRef.id), publicBrief);
    transaction.create(idempotencyRef, {
      scope,
      briefId: briefRef.id,
      createdAt: now,
    });
    return documentData(briefRef.id, newBrief);
  });

  const emailQueued = await queueBriefAlert({
    briefId: String(brief.id),
    department: departmentForService(input.intake.serviceType),
    customerName: input.customer.name,
    customerEmail: input.customer.email,
    customerPhone: input.customer.phone,
    serviceType: input.intake.serviceType,
    destination: input.intake.destination,
    travelDates: input.intake.travelDates,
    budget: input.intake.budget,
    specialRequirements: [
      input.intake.specialRequirements,
      input.additionalComments,
    ].filter(Boolean).join("\n\n"),
    requestedByUid: ownerOpenId || "guest",
  });

  return { reference: brief.id, emailQueued };
}

export async function submitConciergeQuoteHandler(request: CallableRequest<unknown>) {
  const input = parseInput(submitConciergeQuoteSchema, request.data);
  const result = await createBriefHandler({
    ...request,
    data: {
      idempotencyKey: randomUUID(),
      customer: input.customer,
      intake: input.intake,
      conversation: input.conversation,
      additionalComments: input.additionalComments,
      travellers: [],
    },
  });

  return { reference: result.brief.id, emailQueued: result.emailQueued };
}

export async function getMyBriefsHandler(request: CallableRequest<unknown>) {
  const actor = requireAuthenticated(request);
  const snapshot = await getFirestore()
    .collection(BRIEFS)
    .where("ownerOpenId", "==", actor.uid)
    .orderBy("submittedAt", "desc")
    .limit(100)
    .get();

  return { briefs: snapshot.docs.map(doc => documentData(doc.id, doc.data())) };
}

export async function listBriefsHandler(request: CallableRequest<unknown>) {
  const actor = await requireStaff(request);
  const input = parseInput(listBriefsSchema, request.data);
  if (input.department) assertDepartmentAccess(actor, input.department);

  let query: FirebaseFirestore.Query = getFirestore().collection(BRIEFS);
  if (input.department) query = query.where("assignedDepartment", "==", input.department);
  else if (actor.role === "staff") query = query.where("assignedDepartment", "in", actor.departments);
  if (input.status) query = query.where("status", "==", input.status);
  query = query.orderBy("updatedAt", "desc").limit(input.limit);

  const snapshot = await query.get();
  return { briefs: snapshot.docs.map(doc => documentData(doc.id, doc.data())) };
}

export async function updateBriefHandler(request: CallableRequest<unknown>) {
  const actor = await requireStaff(request);
  const input = parseInput(updateBriefSchema, request.data);
  const firestore = getFirestore();
  const ref = firestore.collection(BRIEFS).doc(input.briefId);

  const updated = await firestore.runTransaction(async transaction => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists) throw new HttpsError("not-found", "The brief could not be found.");
    const current = snapshot.data() as Record<string, unknown>;
    const department = String(current.assignedDepartment ?? departmentForService(
      (current.intake as { serviceType: Parameters<typeof departmentForService>[0] }).serviceType,
    )) as Department;
    assertDepartmentAccess(actor, department);

    const version = Number(current.version ?? 1);
    if (version !== input.expectedVersion) {
      throw new HttpsError("aborted", "This brief was updated by another staff member. Refresh and try again.");
    }

    const patch: Record<string, unknown> = {
      updatedAt: Date.now(),
      version: version + 1,
      lastUpdatedByUid: actor.uid,
      lastUpdatedByName: actor.name,
    };
    if (input.status !== undefined) patch.status = input.status;
    if (input.assignedToUid !== undefined) patch.assignedToUid = input.assignedToUid;
    if (input.assignedToName !== undefined) patch.assignedToName = input.assignedToName;
    if (input.priority !== undefined) patch.priority = input.priority;
    if (input.teamNotes !== undefined) patch.teamNotes = input.teamNotes;
    if (input.quotation !== undefined) patch.quotation = input.quotation;

    transaction.update(ref, patch);
    return { department, brief: documentData(snapshot.id, { ...current, ...patch }) };
  });

  await writeAuditEvent({
    actor,
    action: "brief.updated",
    targetType: "brief",
    targetId: input.briefId,
    department: updated.department,
    metadata: {
      status: input.status ?? null,
      assignmentChanged: input.assignedToUid !== undefined,
      quotationChanged: input.quotation !== undefined,
    },
  });

  const quotation = input.quotation;
  const customer = updated.brief.customer as { name?: unknown } | undefined;
  const emailQueued = quotation
    ? await queueQuotationEmail({
        briefId: input.briefId,
        version: Number(updated.brief.version),
        customerName: typeof customer?.name === "string" ? customer.name : "BTD customer",
        quotationTitle: quotation.title,
        requestedByUid: actor.uid,
      })
    : false;

  return { brief: updated.brief, emailQueued };
}
