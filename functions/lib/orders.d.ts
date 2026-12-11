import { type CallableRequest } from "firebase-functions/v2/https";
export declare function createOrderFromBriefHandler(request: CallableRequest<unknown>): Promise<{
    order: ({
        id: string;
    } & FirebaseFirestore.DocumentData) | ({
        id: string;
    } & {
        briefId: string;
        ownerOpenId: unknown;
        customer: unknown;
        serviceType: "travel" | "conference" | "event" | "accommodation" | "transport" | "consulting" | "catering";
        department: "consulting" | "catering" | "tours" | "events" | "reservations";
        status: string;
        amount: string;
        currency: string;
        summary: string;
        items: {
            description: string;
            quantity: number;
            unitPrice: string;
        }[];
        internalNotes: string;
        version: number;
        createdByUid: string;
        createdByName: string;
        createdAt: number;
        updatedAt: number;
    });
}>;
export declare function getMyOrdersHandler(request: CallableRequest<unknown>): Promise<{
    orders: ({
        id: string;
    } & FirebaseFirestore.DocumentData)[];
}>;
export declare function listOrdersHandler(request: CallableRequest<unknown>): Promise<{
    orders: ({
        id: string;
    } & FirebaseFirestore.DocumentData)[];
}>;
export declare function updateOrderHandler(request: CallableRequest<unknown>): Promise<{
    order: {
        id: string;
    } & {
        [x: string]: unknown;
    };
}>;
