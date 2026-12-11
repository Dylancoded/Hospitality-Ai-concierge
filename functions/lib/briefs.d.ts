import { type CallableRequest } from "firebase-functions/v2/https";
export declare function createBriefHandler(request: CallableRequest<unknown>): Promise<{
    brief: ({
        id: string;
    } & FirebaseFirestore.DocumentData) | ({
        id: string;
    } & {
        ownerOpenId: string;
        status: string;
        customer: {
            name: string;
            email: string;
            phone: string;
        };
        intake: {
            serviceType: "travel" | "conference" | "event" | "accommodation" | "transport" | "consulting" | "catering";
            destination: string;
            travelDates: string;
            groupDetails: string;
            budget: string;
            accommodation: string;
            activities: string;
            transport: string;
            venueRequirements: string;
            specialRequirements: string;
            readyForQuote: boolean;
        };
        conversation: {
            role: "user" | "assistant";
            content: string;
        }[];
        additionalComments: string;
        teamNotes: string;
        quotation: null;
        travellers: {
            id: string;
            fullName: string;
            travellerType: "adult" | "child" | "infant";
            nationality: string;
            dietaryRequirements: string;
            accessibilityNeeds: string;
            notes: string;
        }[];
        assignedDepartment: "consulting" | "catering" | "tours" | "events" | "reservations";
        assignedToUid: null;
        assignedToName: null;
        priority: string;
        orderId: null;
        source: string;
        version: number;
        submittedAt: number;
        updatedAt: number;
    });
    emailQueued: boolean;
}>;
export declare function getMyBriefsHandler(request: CallableRequest<unknown>): Promise<{
    briefs: ({
        id: string;
    } & FirebaseFirestore.DocumentData)[];
}>;
export declare function listBriefsHandler(request: CallableRequest<unknown>): Promise<{
    briefs: ({
        id: string;
    } & FirebaseFirestore.DocumentData)[];
}>;
export declare function updateBriefHandler(request: CallableRequest<unknown>): Promise<{
    brief: {
        id: string;
    } & {
        [x: string]: unknown;
    };
    emailQueued: boolean;
}>;
