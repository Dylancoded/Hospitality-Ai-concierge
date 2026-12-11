import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createConciergeRequest: vi.fn(),
  listCustomerConciergeRequests: vi.fn(),
  listSavedTravellers: vi.fn(),
  notifyOwner: vi.fn(),
  sendBtdMail: vi.fn(),
}));

vi.mock("./conciergeStore", () => ({
  REQUEST_STATUSES: [
    "new",
    "under_review",
    "contacted",
    "negotiating",
    "quotation_sent",
    "confirmed",
    "completed",
    "cancelled",
  ],
  createConciergeRequest: mocks.createConciergeRequest,
  listCustomerConciergeRequests: mocks.listCustomerConciergeRequests,
  listConciergeRequests: vi.fn(),
  updateConciergeRequest: vi.fn(),
}));

vi.mock("./_core/notification", () => ({
  notifyOwner: mocks.notifyOwner,
}));
vi.mock("./btdEmail", () => ({
  buildQuotationEmail: vi.fn(),
  buildRequestAlert: vi.fn(() => ({ to: "test@example.com", subject: "Test", text: "Test" })),
  sendBtdMail: mocks.sendBtdMail,
}));
vi.mock("./customerStore", () => ({ listSavedTravellers: mocks.listSavedTravellers }));
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn(),
  listLLMModels: vi.fn(),
}));

import { conciergeRouter } from "./routers/concierge";

const sampleIntake = {
  serviceType: "travel" as const,
  destination: "Naivasha",
  travelDates: "10–12 October",
  groupDetails: "6 adults",
  budget: "KSh 5,000 per person",
  accommodation: "Two nights",
  activities: "Boat ride",
  transport: "Pickup from Nairobi",
  venueRequirements: "",
  specialRequirements: "",
  readyForQuote: true,
};

describe("concierge router", () => {
  it("stores a public quote request and notifies the BTD owner", async () => {
    mocks.createConciergeRequest.mockResolvedValue({
      id: "request-123",
      customer: { name: "Amina", email: "amina@example.com", phone: "+254700000000" },
      intake: sampleIntake,
    });
    mocks.notifyOwner.mockResolvedValue(true);

    const caller = conciergeRouter.createCaller({ user: { openId: "customer-test", role: "user" } } as never);
    const result = await caller.submit({
      customer: { name: "Amina", email: "amina@example.com", phone: "+254700000000" },
      intake: sampleIntake,
      conversation: [{ role: "user", content: "I need a getaway in Naivasha." }],
      additionalComments: "Please include meals.",
    });

    expect(mocks.createConciergeRequest).toHaveBeenCalledWith(expect.objectContaining({
      customer: { name: "Amina", email: "amina@example.com", phone: "+254700000000" },
      intake: sampleIntake,
    }));
    expect(mocks.notifyOwner).toHaveBeenCalledWith(expect.objectContaining({ title: "New BTD Concierge request" }));
    expect(result).toEqual({ reference: "request-123", notificationDelivered: true, departmentEmailDelivered: undefined });
  });

  it("accepts a consulting brief as a supported service option", async () => {
    const consultingIntake = { ...sampleIntake, serviceType: "consulting" as const, destination: "", groupDetails: "BTD growth planning", specialRequirements: "Commercial launch strategy" };
    mocks.createConciergeRequest.mockResolvedValue({ id: "consulting-request", customer: { name: "Amina", email: "amina@example.com", phone: "+254700000000" }, intake: consultingIntake });
    mocks.notifyOwner.mockResolvedValue(false);
    const caller = conciergeRouter.createCaller({ user: { openId: "customer-test", role: "user" } } as never);

    const result = await caller.submit({
      customer: { name: "Amina", email: "amina@example.com", phone: "+254700000000" },
      intake: consultingIntake,
      conversation: [{ role: "user", content: "We need consulting support." }],
      additionalComments: "",
    });

    expect(mocks.createConciergeRequest).toHaveBeenCalledWith(expect.objectContaining({ intake: consultingIntake }));
    expect(result.reference).toBe("consulting-request");
  });

  it("copies only selected travellers owned by the authenticated customer", async () => {
    mocks.listSavedTravellers.mockResolvedValue([
      { id: "traveller-1", ownerOpenId: "customer-test", fullName: "Nia", travellerType: "adult", nationality: "Kenyan", dietaryRequirements: "", accessibilityNeeds: "", notes: "", createdAt: 1, updatedAt: 1 },
      { id: "traveller-2", ownerOpenId: "different-customer", fullName: "Other", travellerType: "adult", nationality: "", dietaryRequirements: "", accessibilityNeeds: "", notes: "", createdAt: 1, updatedAt: 1 },
    ]);
    mocks.createConciergeRequest.mockResolvedValue({ id: "request-with-traveller", customer: { name: "Amina", email: "amina@example.com", phone: "+254700000000" }, intake: sampleIntake });
    mocks.notifyOwner.mockResolvedValue(false);
    const caller = conciergeRouter.createCaller({ user: { openId: "customer-test", role: "user" } } as never);

    await caller.submit({ customer: { name: "Amina", email: "amina@example.com", phone: "+254700000000" }, intake: sampleIntake, conversation: [{ role: "user", content: "Include Nia." }], additionalComments: "", travellerIds: ["traveller-1", "traveller-2"] });

    expect(mocks.createConciergeRequest).toHaveBeenLastCalledWith(expect.objectContaining({ travellers: [expect.objectContaining({ id: "traveller-1", fullName: "Nia" })] }));
  });

  it("scopes the customer account query to the authenticated account", async () => {
    mocks.listCustomerConciergeRequests.mockResolvedValue([]);
    const caller = conciergeRouter.createCaller({ user: { openId: "customer-owner", role: "user" } } as never);

    await caller.mine();

    expect(mocks.listCustomerConciergeRequests).toHaveBeenCalledWith("customer-owner");
  });

  it("prevents unauthenticated visitors from reading the internal request list", async () => {
    const caller = conciergeRouter.createCaller({ user: null } as never);
    await expect(caller.list()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});
