import { getFirestore } from "firebase-admin/firestore";
import { defineSecret, defineString } from "firebase-functions/params";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import nodemailer from "nodemailer";
import { departmentForService, type Department } from "./domain.js";

export const smtpPassword = defineSecret("SMTP_PASSWORD");
const smtpHost = defineString("SMTP_HOST", { default: "mail.btdhospitality.co.ke" });
const smtpPort = defineString("SMTP_PORT", { default: "465" });
const smtpUser = defineString("SMTP_USER", { default: "info@btdhospitality.co.ke" });
const smtpSecure = defineString("SMTP_SECURE", { default: "true" });

const DEPARTMENT_RECIPIENTS: Record<Department, string> = {
  tours: "tours@btdhospitality.co.ke, info@btdhospitality.co.ke",
  events: "events@btdhospitality.co.ke, info@btdhospitality.co.ke",
  catering: "caterers@btdhospitality.co.ke, info@btdhospitality.co.ke",
  consulting: "cons@btdhospitality.co.ke, info@btdhospitality.co.ke",
  reservations: "info@btdhospitality.co.ke",
};

type EmailDispatchInput = {
  id: string;
  to: string;
  subject: string;
  text: string;
  html?: string;
  category: "brief_alert" | "quotation" | "operational";
  relatedBriefId?: string;
  relatedOrderId?: string;
  requestedByUid: string;
};

export function departmentRecipient(department: Department): string {
  return DEPARTMENT_RECIPIENTS[department];
}

export async function queueEmailDispatch(input: EmailDispatchInput): Promise<boolean> {
  try {
    const ref = getFirestore().collection("emailDispatches").doc(input.id);
    await ref.create({
      to: input.to,
      subject: input.subject,
      text: input.text,
      ...(input.html ? { html: input.html } : {}),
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
  } catch (error) {
    const code = (error as { code?: string | number }).code;
    if (code === 6 || code === "already-exists") return true;
    console.error("[Email outbox] Could not queue dispatch", input.id, error);
    return false;
  }
}

export async function queueBriefAlert(input: {
  briefId: string;
  department: Department;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  serviceType?: string;
  destination: string;
  travelDates?: string;
  budget?: string;
  specialRequirements?: string;
  requestedByUid: string;
}): Promise<boolean> {
  const details = briefAlertContent(input);

  return queueEmailDispatch({
    id: `brief-${input.briefId}-new`,
    to: departmentRecipient(input.department),
    subject: `New Brief Received: ${input.customerName}`,
    ...details,
    category: "brief_alert",
    relatedBriefId: input.briefId,
    requestedByUid: input.requestedByUid,
  });
}

export function briefAlertContent(input: {
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  serviceType?: string;
  destination: string;
  travelDates?: string;
  budget?: string;
  specialRequirements?: string;
}) {
  const customerName = input.customerName || "BTD customer";
  const details: [string, string][] = [
    ["Customer Name", customerName],
    ["Customer Email", input.customerEmail || "Not provided"],
    ["Customer Phone", input.customerPhone || "Not provided"],
    ["Service Type", input.serviceType || "Not specified"],
    ["Destination", input.destination || "Not provided"],
    ["Travel / Event Dates", input.travelDates || "Not provided"],
    ["Budget", input.budget || "Not provided"],
    ["Brief Details", input.specialRequirements || "None"],
  ];
  const escapeHtml = (value: string) =>
    value.replace(/[&<>"']/g, character => {
      const entities: Record<string, string> = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };
      return entities[character] ?? character;
    });

  return {
    text: ["A new brief has been received:", ...details.map(([label, value]) => `${label}: ${value}`)].join("\n"),
    html: `
      <h3>A new brief has been received:</h3>
      ${details.map(([label, value]) => `<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</p>`).join("\n      ")}
    `,
  };
}

export async function queueQuotationEmail(input: {
  briefId: string;
  version: number;
  customerName: string;
  quotationTitle: string;
  requestedByUid: string;
}): Promise<boolean> {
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

export function publicBriefToConciergeRequest(briefId: string, data: Record<string, unknown>) {
  const liveBrief = data.liveBrief as Record<string, unknown>;
  const submittedAt = data.submittedAt as { toMillis?: () => number } | undefined;
  const timestamp = typeof submittedAt?.toMillis === "function" ? submittedAt.toMillis() : Date.now();

  return {
    id: briefId,
    ownerOpenId: typeof data.userId === "string" ? data.userId : "",
    status: "new",
    customer: {
      name: String(liveBrief.customerName ?? "BTD customer"),
      email: String(liveBrief.email ?? ""),
      phone: String(liveBrief.phone ?? ""),
    },
    intake: data.intake,
    conversation: Array.isArray(data.conversation) ? data.conversation : [],
    additionalComments: String(data.additionalComments ?? ""),
    teamNotes: "",
    quotation: null,
    travellers: [],
    submittedAt: timestamp,
    updatedAt: timestamp,
  };
}

export const processEmailDispatch = onDocumentCreated(
  {
    document: "emailDispatches/{dispatchId}",
    region: "us-central1",
    secrets: [smtpPassword],
    timeoutSeconds: 60,
    memory: "256MiB",
    retry: false,
  },
  async event => {
    const snapshot = event.data;
    if (!snapshot) return;
    const data = snapshot.data() as Record<string, unknown>;
    if (data.status !== "queued") return;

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
        ...(typeof data.html === "string" ? { html: data.html } : {}),
      });
      await snapshot.ref.update({
        status: "sent",
        messageId: result.messageId,
        accepted: result.accepted,
        rejected: result.rejected,
        sentAt: Date.now(),
        updatedAt: Date.now(),
      });
    } catch (error) {
      console.error("[Email outbox] Delivery failed", event.params.dispatchId, error);
      await snapshot.ref.update({
        status: "failed",
        errorCode: (error as { code?: string }).code ?? "SMTP_ERROR",
        errorMessage: error instanceof Error ? error.message.slice(0, 500) : "Unknown SMTP error",
        failedAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
  },
);

export const processPublicBrief = onDocumentCreated(
  {
    document: "briefs/{briefId}",
    region: "us-central1",
    retry: false,
  },
  async event => {
    const snapshot = event.data;
    if (!snapshot) return;

    const data = snapshot.data() as Record<string, unknown>;
    if (data.source === "firebase_functions") return;

    const existingRequest = await getFirestore().collection("conciergeRequests").doc(snapshot.id).get();
    if (existingRequest.data()?.source === "contact_form") return;

    const liveBrief = data.liveBrief as Record<string, unknown> | undefined;
    const intake = data.intake as Record<string, unknown> | undefined;
    const customerName = String(liveBrief?.customerName ?? "BTD customer");
    const destination = String(liveBrief?.destination ?? "");
    const serviceType = String(intake?.serviceType ?? liveBrief?.serviceType ?? "");
    const customerEmail = String(liveBrief?.email ?? "");
    const customerPhone = String(liveBrief?.phone ?? "");
    const travelDates = String(intake?.travelDates ?? liveBrief?.dates ?? "");
    const department = departmentForService(serviceType as Parameters<typeof departmentForService>[0]);

    const firestore = getFirestore();
    const requestRef = firestore.collection("conciergeRequests").doc(snapshot.id);
    await firestore.runTransaction(async transaction => {
      const request = await transaction.get(requestRef);
      if (!request.exists) transaction.create(requestRef, publicBriefToConciergeRequest(snapshot.id, data));
    });

    await queueBriefAlert({
      briefId: snapshot.id,
      department,
      customerName,
      customerEmail,
      customerPhone,
      serviceType,
      destination,
      travelDates,
      budget: String(liveBrief?.budget ?? ""),
      specialRequirements: String(intake?.specialRequirements ?? ""),
      requestedByUid: String(data.userId ?? "guest"),
    });
  },
);
