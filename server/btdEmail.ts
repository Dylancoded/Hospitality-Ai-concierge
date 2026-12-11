import nodemailer from "nodemailer";
import type { ConciergeRequestRecord, CustomerQuotation } from "./conciergeStore";

export const BTD_RECIPIENTS = {
  quotation: "info@btdhospitality.co.ke",
  travel: "tours@btdhospitality.co.ke, info@btdhospitality.co.ke",
  conference: "events@btdhospitality.co.ke, info@btdhospitality.co.ke",
  event: "events@btdhospitality.co.ke, info@btdhospitality.co.ke",
  accommodation: "tours@btdhospitality.co.ke, info@btdhospitality.co.ke",
  transport: "tours@btdhospitality.co.ke, info@btdhospitality.co.ke",
  consulting: "cons@btdhospitality.co.ke, info@btdhospitality.co.ke",
  catering: "caterers@btdhospitality.co.ke, info@btdhospitality.co.ke",
} as const;

export type BtdMail = { to: string; subject: string; text: string };

export function recipientForService(serviceType: ConciergeRequestRecord["intake"]["serviceType"]): string {
  return BTD_RECIPIENTS[serviceType];
}

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT);
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  const secure = process.env.SMTP_SECURE === "true";
  if (!host || !port || !user || !password) return null;
  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass: password },
    requireTLS: !secure,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
}

export async function sendBtdMail(mail: BtdMail): Promise<boolean> {
  const transporter = createTransporter();
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  if (!transporter || !from) return false;
  try {
    await transporter.sendMail({ from, to: mail.to, subject: mail.subject, text: mail.text });
    return true;
  } catch (error) {
    console.warn("[BTD Email] Delivery failed; Firebase request remains authoritative", String(error));
    return false;
  } finally {
    transporter.close();
  }
}

export function buildRequestAlert(request: ConciergeRequestRecord): BtdMail {
  return {
    to: recipientForService(request.intake.serviceType),
    subject: `BTD request ${request.id} — ${request.intake.serviceType}`,
    text: [
      `A new BTD ${request.intake.serviceType} request is ready for review.`,
      `Reference: ${request.id}`,
      `Customer: ${request.customer.name}`,
      `Email: ${request.customer.email}`,
      `Phone: ${request.customer.phone}`,
      `Destination: ${request.intake.destination || "Not specified"}`,
      `Dates: ${request.intake.travelDates || "Not specified"}`,
      `Group: ${request.intake.groupDetails || "Not specified"}`,
      "Review the complete brief in the protected BTD concierge dashboard.",
    ].join("\n"),
  };
}

export function buildQuotationEmail(request: ConciergeRequestRecord, quotation: CustomerQuotation): BtdMail {
  return {
    to: BTD_RECIPIENTS.quotation,
    subject: `BTD quotation ready — ${request.id}`,
    text: [
      `A quotation has been prepared for BTD request ${request.id}.`,
      `Customer: ${request.customer.name}`,
      `Email: ${request.customer.email}`,
      `Title: ${quotation.title}`,
      `Summary: ${quotation.summary}`,
      `Amount: ${quotation.currency} ${quotation.amount}`,
      `Valid until: ${quotation.validUntil}`,
      `Included: ${quotation.includedItems.join(", ") || "As discussed"}`,
      `Notes: ${quotation.notes || "None"}`,
    ].join("\n"),
  };
}
