import { z } from "zod";
export const SERVICE_TYPES = [
    "travel",
    "conference",
    "event",
    "accommodation",
    "transport",
    "consulting",
    "catering",
];
export const DEPARTMENTS = [
    "tours",
    "events",
    "catering",
    "consulting",
    "reservations",
];
export const BRIEF_STATUSES = [
    "new",
    "under_review",
    "contacted",
    "negotiating",
    "quotation_sent",
    "confirmed",
    "completed",
    "cancelled",
];
export const ORDER_STATUSES = [
    "draft",
    "quotation_sent",
    "deposit_pending",
    "confirmed",
    "in_progress",
    "completed",
    "cancelled",
];
export const departmentSchema = z.enum(DEPARTMENTS);
export const briefStatusSchema = z.enum(BRIEF_STATUSES);
export const orderStatusSchema = z.enum(ORDER_STATUSES);
export const conciergeMessageSchema = z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().trim().min(1).max(2_000),
});
export const conciergeIntakeSchema = z.object({
    serviceType: z.enum(SERVICE_TYPES),
    destination: z.string().trim().max(160).default(""),
    travelDates: z.string().trim().max(160).default(""),
    groupDetails: z.string().trim().max(160).default(""),
    budget: z.string().trim().max(160).default(""),
    accommodation: z.string().trim().max(400).default(""),
    activities: z.string().trim().max(400).default(""),
    transport: z.string().trim().max(400).default(""),
    venueRequirements: z.string().trim().max(500).default(""),
    specialRequirements: z.string().trim().max(500).default(""),
    readyForQuote: z.boolean().default(false),
});
export const customerContactSchema = z.object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(320),
    phone: z.string().trim().min(6).max(50),
});
export const quotationSchema = z.object({
    title: z.string().trim().min(1).max(160),
    summary: z.string().trim().max(1_200),
    amount: z.string().trim().max(80),
    currency: z.string().trim().max(12),
    validUntil: z.string().trim().max(80),
    includedItems: z.array(z.string().trim().min(1).max(200)).max(20),
    notes: z.string().trim().max(2_000),
});
export const createBriefSchema = z.object({
    idempotencyKey: z.string().trim().min(8).max(120),
    customer: customerContactSchema,
    intake: conciergeIntakeSchema,
    conversation: z.array(conciergeMessageSchema).max(24).default([]),
    additionalComments: z.string().trim().max(2_000).default(""),
    travellers: z.array(z.object({
        id: z.string().trim().min(1).max(120),
        fullName: z.string().trim().min(1).max(160),
        travellerType: z.enum(["adult", "child", "infant"]),
        nationality: z.string().trim().max(120).default(""),
        dietaryRequirements: z.string().trim().max(500).default(""),
        accessibilityNeeds: z.string().trim().max(500).default(""),
        notes: z.string().trim().max(1_000).default(""),
    })).max(20).default([]),
});
export const listBriefsSchema = z.object({
    department: departmentSchema.optional(),
    status: briefStatusSchema.optional(),
    limit: z.number().int().min(1).max(100).default(50),
}).default({ limit: 50 });
export const updateBriefSchema = z.object({
    briefId: z.string().trim().min(1).max(160),
    expectedVersion: z.number().int().min(1),
    status: briefStatusSchema.optional(),
    assignedToUid: z.string().trim().max(160).nullable().optional(),
    assignedToName: z.string().trim().max(160).nullable().optional(),
    priority: z.enum(["low", "normal", "high", "urgent"]).optional(),
    teamNotes: z.string().trim().max(4_000).optional(),
    quotation: quotationSchema.nullable().optional(),
});
export const createOrderSchema = z.object({
    briefId: z.string().trim().min(1).max(160),
    expectedBriefVersion: z.number().int().min(1),
    amount: z.string().trim().max(80),
    currency: z.string().trim().min(3).max(12),
    summary: z.string().trim().max(1_200),
    items: z.array(z.object({
        description: z.string().trim().min(1).max(240),
        quantity: z.number().positive().max(100_000),
        unitPrice: z.string().trim().max(80),
    })).max(100).default([]),
});
export const updateOrderSchema = z.object({
    orderId: z.string().trim().min(1).max(160),
    expectedVersion: z.number().int().min(1),
    status: orderStatusSchema,
    internalNotes: z.string().trim().max(4_000).optional(),
});
export const conciergechatSchema = z.object({
    conversationId: z.string().trim().min(1).max(160).nullable().optional(),
    messages: z.array(conciergeMessageSchema).min(1).max(24),
    intake: conciergeIntakeSchema,
});
const ORDER_TRANSITIONS = {
    draft: ["quotation_sent", "cancelled"],
    quotation_sent: ["deposit_pending", "confirmed", "cancelled"],
    deposit_pending: ["confirmed", "cancelled"],
    confirmed: ["in_progress", "cancelled"],
    in_progress: ["completed", "cancelled"],
    completed: [],
    cancelled: [],
};
export function canTransitionOrder(from, to) {
    return from === to || ORDER_TRANSITIONS[from].includes(to);
}
export function departmentForService(serviceType) {
    if (serviceType === "travel")
        return "tours";
    if (serviceType === "conference" || serviceType === "event")
        return "events";
    if (serviceType === "catering")
        return "catering";
    if (serviceType === "consulting")
        return "consulting";
    return "reservations";
}
//# sourceMappingURL=domain.js.map