import { z } from "zod";
export declare const SERVICE_TYPES: readonly ["travel", "conference", "event", "accommodation", "transport", "consulting", "catering"];
export declare const DEPARTMENTS: readonly ["tours", "events", "catering", "consulting", "reservations"];
export declare const BRIEF_STATUSES: readonly ["new", "under_review", "contacted", "negotiating", "quotation_sent", "confirmed", "completed", "cancelled"];
export declare const ORDER_STATUSES: readonly ["draft", "quotation_sent", "deposit_pending", "confirmed", "in_progress", "completed", "cancelled"];
export declare const departmentSchema: z.ZodEnum<{
    consulting: "consulting";
    catering: "catering";
    tours: "tours";
    events: "events";
    reservations: "reservations";
}>;
export declare const briefStatusSchema: z.ZodEnum<{
    new: "new";
    under_review: "under_review";
    contacted: "contacted";
    negotiating: "negotiating";
    quotation_sent: "quotation_sent";
    confirmed: "confirmed";
    completed: "completed";
    cancelled: "cancelled";
}>;
export declare const orderStatusSchema: z.ZodEnum<{
    quotation_sent: "quotation_sent";
    confirmed: "confirmed";
    completed: "completed";
    cancelled: "cancelled";
    draft: "draft";
    deposit_pending: "deposit_pending";
    in_progress: "in_progress";
}>;
export declare const conciergeMessageSchema: z.ZodObject<{
    role: z.ZodEnum<{
        user: "user";
        assistant: "assistant";
    }>;
    content: z.ZodString;
}, z.core.$strip>;
export declare const conciergeIntakeSchema: z.ZodObject<{
    serviceType: z.ZodEnum<{
        travel: "travel";
        conference: "conference";
        event: "event";
        accommodation: "accommodation";
        transport: "transport";
        consulting: "consulting";
        catering: "catering";
    }>;
    destination: z.ZodDefault<z.ZodString>;
    travelDates: z.ZodDefault<z.ZodString>;
    groupDetails: z.ZodDefault<z.ZodString>;
    budget: z.ZodDefault<z.ZodString>;
    accommodation: z.ZodDefault<z.ZodString>;
    activities: z.ZodDefault<z.ZodString>;
    transport: z.ZodDefault<z.ZodString>;
    venueRequirements: z.ZodDefault<z.ZodString>;
    specialRequirements: z.ZodDefault<z.ZodString>;
    readyForQuote: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
export declare const customerContactSchema: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodString;
    phone: z.ZodString;
}, z.core.$strip>;
export declare const quotationSchema: z.ZodObject<{
    title: z.ZodString;
    summary: z.ZodString;
    amount: z.ZodString;
    currency: z.ZodString;
    validUntil: z.ZodString;
    includedItems: z.ZodArray<z.ZodString>;
    notes: z.ZodString;
}, z.core.$strip>;
export declare const createBriefSchema: z.ZodObject<{
    idempotencyKey: z.ZodString;
    customer: z.ZodObject<{
        name: z.ZodString;
        email: z.ZodString;
        phone: z.ZodString;
    }, z.core.$strip>;
    intake: z.ZodObject<{
        serviceType: z.ZodEnum<{
            travel: "travel";
            conference: "conference";
            event: "event";
            accommodation: "accommodation";
            transport: "transport";
            consulting: "consulting";
            catering: "catering";
        }>;
        destination: z.ZodDefault<z.ZodString>;
        travelDates: z.ZodDefault<z.ZodString>;
        groupDetails: z.ZodDefault<z.ZodString>;
        budget: z.ZodDefault<z.ZodString>;
        accommodation: z.ZodDefault<z.ZodString>;
        activities: z.ZodDefault<z.ZodString>;
        transport: z.ZodDefault<z.ZodString>;
        venueRequirements: z.ZodDefault<z.ZodString>;
        specialRequirements: z.ZodDefault<z.ZodString>;
        readyForQuote: z.ZodDefault<z.ZodBoolean>;
    }, z.core.$strip>;
    conversation: z.ZodDefault<z.ZodArray<z.ZodObject<{
        role: z.ZodEnum<{
            user: "user";
            assistant: "assistant";
        }>;
        content: z.ZodString;
    }, z.core.$strip>>>;
    additionalComments: z.ZodDefault<z.ZodString>;
    travellers: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        fullName: z.ZodString;
        travellerType: z.ZodEnum<{
            adult: "adult";
            child: "child";
            infant: "infant";
        }>;
        nationality: z.ZodDefault<z.ZodString>;
        dietaryRequirements: z.ZodDefault<z.ZodString>;
        accessibilityNeeds: z.ZodDefault<z.ZodString>;
        notes: z.ZodDefault<z.ZodString>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export declare const listBriefsSchema: z.ZodDefault<z.ZodObject<{
    department: z.ZodOptional<z.ZodEnum<{
        consulting: "consulting";
        catering: "catering";
        tours: "tours";
        events: "events";
        reservations: "reservations";
    }>>;
    status: z.ZodOptional<z.ZodEnum<{
        new: "new";
        under_review: "under_review";
        contacted: "contacted";
        negotiating: "negotiating";
        quotation_sent: "quotation_sent";
        confirmed: "confirmed";
        completed: "completed";
        cancelled: "cancelled";
    }>>;
    limit: z.ZodDefault<z.ZodNumber>;
}, z.core.$strip>>;
export declare const updateBriefSchema: z.ZodObject<{
    briefId: z.ZodString;
    expectedVersion: z.ZodNumber;
    status: z.ZodOptional<z.ZodEnum<{
        new: "new";
        under_review: "under_review";
        contacted: "contacted";
        negotiating: "negotiating";
        quotation_sent: "quotation_sent";
        confirmed: "confirmed";
        completed: "completed";
        cancelled: "cancelled";
    }>>;
    assignedToUid: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    assignedToName: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    priority: z.ZodOptional<z.ZodEnum<{
        low: "low";
        normal: "normal";
        high: "high";
        urgent: "urgent";
    }>>;
    teamNotes: z.ZodOptional<z.ZodString>;
    quotation: z.ZodOptional<z.ZodNullable<z.ZodObject<{
        title: z.ZodString;
        summary: z.ZodString;
        amount: z.ZodString;
        currency: z.ZodString;
        validUntil: z.ZodString;
        includedItems: z.ZodArray<z.ZodString>;
        notes: z.ZodString;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export declare const createOrderSchema: z.ZodObject<{
    briefId: z.ZodString;
    expectedBriefVersion: z.ZodNumber;
    amount: z.ZodString;
    currency: z.ZodString;
    summary: z.ZodString;
    items: z.ZodDefault<z.ZodArray<z.ZodObject<{
        description: z.ZodString;
        quantity: z.ZodNumber;
        unitPrice: z.ZodString;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export declare const updateOrderSchema: z.ZodObject<{
    orderId: z.ZodString;
    expectedVersion: z.ZodNumber;
    status: z.ZodEnum<{
        quotation_sent: "quotation_sent";
        confirmed: "confirmed";
        completed: "completed";
        cancelled: "cancelled";
        draft: "draft";
        deposit_pending: "deposit_pending";
        in_progress: "in_progress";
    }>;
    internalNotes: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const conciergechatSchema: z.ZodObject<{
    conversationId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    messages: z.ZodArray<z.ZodObject<{
        role: z.ZodEnum<{
            user: "user";
            assistant: "assistant";
        }>;
        content: z.ZodString;
    }, z.core.$strip>>;
    intake: z.ZodObject<{
        serviceType: z.ZodEnum<{
            travel: "travel";
            conference: "conference";
            event: "event";
            accommodation: "accommodation";
            transport: "transport";
            consulting: "consulting";
            catering: "catering";
        }>;
        destination: z.ZodDefault<z.ZodString>;
        travelDates: z.ZodDefault<z.ZodString>;
        groupDetails: z.ZodDefault<z.ZodString>;
        budget: z.ZodDefault<z.ZodString>;
        accommodation: z.ZodDefault<z.ZodString>;
        activities: z.ZodDefault<z.ZodString>;
        transport: z.ZodDefault<z.ZodString>;
        venueRequirements: z.ZodDefault<z.ZodString>;
        specialRequirements: z.ZodDefault<z.ZodString>;
        readyForQuote: z.ZodDefault<z.ZodBoolean>;
    }, z.core.$strip>;
}, z.core.$strip>;
export type Department = z.infer<typeof departmentSchema>;
export type BriefStatus = z.infer<typeof briefStatusSchema>;
export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type ConciergeIntake = z.infer<typeof conciergeIntakeSchema>;
export type ConciergeMessage = z.infer<typeof conciergeMessageSchema>;
export declare function canTransitionOrder(from: OrderStatus, to: OrderStatus): boolean;
export declare function departmentForService(serviceType: (typeof SERVICE_TYPES)[number]): Department;
