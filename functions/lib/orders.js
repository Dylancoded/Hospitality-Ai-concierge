import { getFirestore } from "firebase-admin/firestore";
import { HttpsError } from "firebase-functions/v2/https";
import { assertDepartmentAccess, requireAuthenticated, requireStaff } from "./auth.js";
import { writeAuditEvent } from "./audit.js";
import { canTransitionOrder, createOrderSchema, departmentForService, orderStatusSchema, updateOrderSchema, } from "./domain.js";
import { parseInput } from "./errors.js";
const ORDERS = "orders";
const BRIEFS = "conciergeRequests";
function documentData(id, data) {
    return { id, ...data };
}
export async function createOrderFromBriefHandler(request) {
    const actor = await requireStaff(request);
    const input = parseInput(createOrderSchema, request.data);
    const firestore = getFirestore();
    const briefRef = firestore.collection(BRIEFS).doc(input.briefId);
    const orderRef = firestore.collection(ORDERS).doc(input.briefId);
    const result = await firestore.runTransaction(async (transaction) => {
        const [briefSnapshot, existingOrder] = await Promise.all([
            transaction.get(briefRef),
            transaction.get(orderRef),
        ]);
        if (!briefSnapshot.exists)
            throw new HttpsError("not-found", "The source brief could not be found.");
        if (existingOrder.exists)
            return documentData(existingOrder.id, existingOrder.data() ?? {});
        const brief = briefSnapshot.data();
        const intake = brief.intake;
        const department = String(brief.assignedDepartment ?? departmentForService(intake.serviceType));
        assertDepartmentAccess(actor, department);
        const briefVersion = Number(brief.version ?? 1);
        if (briefVersion !== input.expectedBriefVersion) {
            throw new HttpsError("aborted", "The source brief changed. Refresh it before creating the order.");
        }
        const now = Date.now();
        const order = {
            briefId: input.briefId,
            ownerOpenId: brief.ownerOpenId,
            customer: brief.customer,
            serviceType: intake.serviceType,
            department,
            status: "draft",
            amount: input.amount,
            currency: input.currency.toUpperCase(),
            summary: input.summary,
            items: input.items,
            internalNotes: "",
            version: 1,
            createdByUid: actor.uid,
            createdByName: actor.name,
            createdAt: now,
            updatedAt: now,
        };
        transaction.create(orderRef, order);
        transaction.update(briefRef, {
            orderId: orderRef.id,
            updatedAt: now,
            version: briefVersion + 1,
            lastUpdatedByUid: actor.uid,
            lastUpdatedByName: actor.name,
        });
        return documentData(orderRef.id, order);
    });
    await writeAuditEvent({
        actor,
        action: "order.created",
        targetType: "order",
        targetId: orderRef.id,
        department: String(result.department),
        metadata: { briefId: input.briefId },
    });
    return { order: result };
}
export async function getMyOrdersHandler(request) {
    const actor = requireAuthenticated(request);
    const snapshot = await getFirestore()
        .collection(ORDERS)
        .where("ownerOpenId", "==", actor.uid)
        .orderBy("updatedAt", "desc")
        .limit(100)
        .get();
    return { orders: snapshot.docs.map(doc => documentData(doc.id, doc.data())) };
}
export async function listOrdersHandler(request) {
    const actor = await requireStaff(request);
    let query = getFirestore().collection(ORDERS);
    if (actor.role === "staff")
        query = query.where("department", "in", actor.departments);
    const snapshot = await query.orderBy("updatedAt", "desc").limit(100).get();
    return { orders: snapshot.docs.map(doc => documentData(doc.id, doc.data())) };
}
export async function updateOrderHandler(request) {
    const actor = await requireStaff(request);
    const input = parseInput(updateOrderSchema, request.data);
    const firestore = getFirestore();
    const ref = firestore.collection(ORDERS).doc(input.orderId);
    const result = await firestore.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(ref);
        if (!snapshot.exists)
            throw new HttpsError("not-found", "The order could not be found.");
        const current = snapshot.data();
        const department = String(current.department);
        assertDepartmentAccess(actor, department);
        const version = Number(current.version ?? 1);
        if (version !== input.expectedVersion) {
            throw new HttpsError("aborted", "This order was updated by another staff member. Refresh and try again.");
        }
        const currentStatus = orderStatusSchema.parse(current.status ?? "draft");
        if (!canTransitionOrder(currentStatus, input.status)) {
            throw new HttpsError("failed-precondition", `The order cannot move from ${currentStatus} to ${input.status}.`);
        }
        const patch = {
            status: input.status,
            updatedAt: Date.now(),
            version: version + 1,
            lastUpdatedByUid: actor.uid,
            lastUpdatedByName: actor.name,
        };
        if (input.internalNotes !== undefined)
            patch.internalNotes = input.internalNotes;
        transaction.update(ref, patch);
        return { department, order: documentData(snapshot.id, { ...current, ...patch }) };
    });
    await writeAuditEvent({
        actor,
        action: "order.status_updated",
        targetType: "order",
        targetId: input.orderId,
        department: result.department,
        metadata: { status: input.status },
    });
    return { order: result.order };
}
//# sourceMappingURL=orders.js.map