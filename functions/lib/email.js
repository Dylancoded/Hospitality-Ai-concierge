import { getFirestore } from "firebase-admin/firestore";
import { defineSecret, defineString } from "firebase-functions/params";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import nodemailer from "nodemailer";
export const smtpPassword = defineSecret("SMTP_PASSWORD");
const smtpHost = defineString("SMTP_HOST", { default: "mail.btdhospitality.co.ke" });
const smtpPort = defineString("SMTP_PORT", { default: "465" });
const smtpUser = defineString("SMTP_USER", { default: "info@btdhospitality.co.ke" });
const smtpSecure = defineString("SMTP_SECURE", { default: "true" });
const DEPARTMENT_RECIPIENTS = {
    tours: "tours@btdhospitality.co.ke",
    events: "events@btdhospitality.co.ke",
    catering: "caterers@btdhospitality.co.ke",
    consulting: "cons@btdhospitality.co.ke",
    reservations: "info@btdhospitality.co.ke",
};
export function departmentRecipient(department) {
    return DEPARTMENT_RECIPIENTS[department];
}
export async function queueEmailDispatch(input) {
    try {
        const ref = getFirestore().collection("emailDispatches").doc(input.id);
        await ref.create({
            to: input.to,
            subject: input.subject,
            text: input.text,
            category: input.category,
            relatedBriefId: input.relatedBriefId ?? null,
            relatedOrderId: input.relatedOrderId ?? null,
            requestedByUid: input.requestedByUid,
            status: "queued",
            attempts: 0,
            createdAt: Date.now(),
            updatedAt: Date.now(),
        });
        return true;
    }
    catch (error) {
        const code = error.code;
        if (code === 6 || code === "already-exists")
            return true;
        console.error("[Email outbox] Could not queue dispatch", input.id, error);
        return false;
    }
}
export async function queueBriefAlert(input) {
    return queueEmailDispatch({
        id: `brief-${input.briefId}-new`,
        to: departmentRecipient(input.department),
        subject: `New BTD ${input.department} brief · ${input.briefId}`,
        text: `${input.customerName} submitted a new BTD brief${input.destination ? ` for ${input.destination}` : ""}. Open the BTD staff platform to review request ${input.briefId}.`,
        category: "brief_alert",
        relatedBriefId: input.briefId,
        requestedByUid: input.requestedByUid,
    });
}
export async function queueQuotationEmail(input) {
    return queueEmailDispatch({
        id: `brief-${input.briefId}-quotation-v${input.version}`,
        to: "info@btdhospitality.co.ke",
        subject: `BTD quotation ready · ${input.briefId}`,
        text: `A quotation titled “${input.quotationTitle}” has been prepared for ${input.customerName}. Open the BTD staff platform to review and send the customer-safe quotation for request ${input.briefId}.`,
        category: "quotation",
        relatedBriefId: input.briefId,
        requestedByUid: input.requestedByUid,
    });
}
export const processEmailDispatch = onDocumentCreated({
    document: "emailDispatches/{dispatchId}",
    region: "us-central1",
    secrets: [smtpPassword],
    timeoutSeconds: 60,
    memory: "256MiB",
    retry: false,
}, async (event) => {
    const snapshot = event.data;
    if (!snapshot)
        return;
    const data = snapshot.data();
    if (data.status !== "queued")
        return;
    const now = Date.now();
    await snapshot.ref.update({
        status: "sending",
        attempts: Number(data.attempts ?? 0) + 1,
        updatedAt: now,
    });
    try {
        const transport = nodemailer.createTransport({
            host: smtpHost.value(),
            port: Number(smtpPort.value()),
            secure: smtpSecure.value().toLowerCase() === "true",
            auth: { user: smtpUser.value(), pass: smtpPassword.value() },
            connectionTimeout: 15_000,
            greetingTimeout: 15_000,
            socketTimeout: 30_000,
        });
        const result = await transport.sendMail({
            from: `BTD Hospitality Experiences <${smtpUser.value()}>`,
            to: String(data.to),
            subject: String(data.subject),
            text: String(data.text),
        });
        await snapshot.ref.update({
            status: "sent",
            messageId: result.messageId,
            accepted: result.accepted,
            rejected: result.rejected,
            sentAt: Date.now(),
            updatedAt: Date.now(),
        });
    }
    catch (error) {
        console.error("[Email outbox] Delivery failed", event.params.dispatchId, error);
        await snapshot.ref.update({
            status: "failed",
            errorCode: error.code ?? "SMTP_ERROR",
            errorMessage: error instanceof Error ? error.message.slice(0, 500) : "Unknown SMTP error",
            failedAt: Date.now(),
            updatedAt: Date.now(),
        });
    }
});
//# sourceMappingURL=email.js.map