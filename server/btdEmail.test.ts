import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  close: vi.fn(),
  sendMail: vi.fn(),
  createTransport: vi.fn(),
}));

vi.mock("nodemailer", () => ({
  default: { createTransport: mocks.createTransport },
}));

import { BTD_RECIPIENTS, buildQuotationEmail, buildRequestAlert, recipientForService, sendBtdMail } from "./btdEmail";

const request = {
  id: "BTD-123",
  ownerOpenId: "firebase-user",
  status: "new",
  customer: { name: "Amina Njeri", email: "amina@example.com", phone: "+254700000000" },
  intake: { serviceType: "consulting", destination: "Nairobi", travelDates: "", groupDetails: "", budget: "", accommodation: "", activities: "", transport: "", venueRequirements: "", specialRequirements: "", readyForQuote: true },
  conversation: [],
  additionalComments: "",
  teamNotes: "",
  quotation: null,
  travellers: [],
  submittedAt: 1,
  updatedAt: 1,
} as const;

describe("BTD email routing", () => {
  beforeEach(() => {
    mocks.createTransport.mockReset();
    mocks.sendMail.mockReset();
    mocks.close.mockReset();
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_PORT;
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASSWORD;
    delete process.env.SMTP_FROM;
  });

  it("maps every customer service to the approved BTD department mailbox and the central info inbox", () => {
    expect(recipientForService("travel")).toBe(`${BTD_RECIPIENTS.travel}, info@btdhospitality.co.ke`);
    expect(recipientForService("conference")).toBe(`${BTD_RECIPIENTS.conference}, info@btdhospitality.co.ke`);
    expect(recipientForService("event")).toBe(`${BTD_RECIPIENTS.event}, info@btdhospitality.co.ke`);
    expect(recipientForService("accommodation")).toBe(`${BTD_RECIPIENTS.accommodation}, info@btdhospitality.co.ke`);
    expect(recipientForService("transport")).toBe(`${BTD_RECIPIENTS.transport}, info@btdhospitality.co.ke`);
    expect(recipientForService("consulting")).toBe(`${BTD_RECIPIENTS.consulting}, info@btdhospitality.co.ke`);
    expect(recipientForService("catering")).toBe("caterers@btdhospitality.co.ke, info@btdhospitality.co.ke");
  });

  it("routes quotation notices to the central BTD quotation inbox", () => {
    const mail = buildQuotationEmail(request, { title: "Advisory brief", summary: "Summary", amount: "1000", currency: "KES", validUntil: "2026-09-30", includedItems: ["Consultation"], notes: "" });
    expect(mail.to).toBe("info@btdhospitality.co.ke");
  });

  it("passes the routed recipient to Nodemailer when SMTP is configured", async () => {
    process.env.SMTP_HOST = "mail.example.com";
    process.env.SMTP_PORT = "465";
    process.env.SMTP_USER = "info@example.com";
    process.env.SMTP_PASSWORD = "test-password";
    process.env.SMTP_SECURE = "true";
    process.env.SMTP_FROM = "BTD <info@example.com>";
    mocks.sendMail.mockResolvedValue(undefined);
    mocks.createTransport.mockReturnValue({ sendMail: mocks.sendMail, close: mocks.close });

    await expect(sendBtdMail(buildRequestAlert(request))).resolves.toBe(true);
    expect(mocks.sendMail).toHaveBeenCalledWith(expect.objectContaining({ to: "cons@btdhospitality.co.ke, info@btdhospitality.co.ke" }));
    expect(mocks.close).toHaveBeenCalledTimes(1);
  });

  it("returns false instead of failing when cPanel SMTP is not configured", async () => {
    await expect(sendBtdMail(buildRequestAlert(request))).resolves.toBe(false);
    expect(mocks.createTransport).not.toHaveBeenCalled();
  });
});
