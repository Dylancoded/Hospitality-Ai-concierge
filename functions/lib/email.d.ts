import type { Department } from "./domain.js";
export declare const smtpPassword: import("firebase-functions/params").SecretParam;
type EmailDispatchInput = {
    id: string;
    to: string;
    subject: string;
    text: string;
    category: "brief_alert" | "quotation" | "operational";
    relatedBriefId?: string;
    relatedOrderId?: string;
    requestedByUid: string;
};
export declare function departmentRecipient(department: Department): string;
export declare function queueEmailDispatch(input: EmailDispatchInput): Promise<boolean>;
export declare function queueBriefAlert(input: {
    briefId: string;
    department: Department;
    customerName: string;
    destination: string;
    requestedByUid: string;
}): Promise<boolean>;
export declare function queueQuotationEmail(input: {
    briefId: string;
    version: number;
    customerName: string;
    quotationTitle: string;
    requestedByUid: string;
}): Promise<boolean>;
export declare const processEmailDispatch: import("firebase-functions").CloudFunction<import("firebase-functions/v2/firestore").FirestoreEvent<import("firebase-functions/v2/firestore").QueryDocumentSnapshot | undefined, {
    dispatchId: string;
}>>;
export {};
