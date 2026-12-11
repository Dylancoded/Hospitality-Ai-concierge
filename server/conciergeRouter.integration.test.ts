import { afterEach, describe, expect, it, vi } from "vitest";
import { getFirebaseFirestore } from "./firebase";

vi.mock("./_core/notification", () => ({
  notifyOwner: async () => false,
}));

import { conciergeRouter } from "./routers/concierge";

let temporaryRequestId: string | null = null;

afterEach(async () => {
  if (!temporaryRequestId) return;
  await getFirebaseFirestore().collection("conciergeRequests").doc(temporaryRequestId).delete();
  temporaryRequestId = null;
});

describe("Firebase-backed concierge router handover", () => {
  it("submits a public brief, returns it to the team list, and saves a team status update", async () => {
    const publicCaller = conciergeRouter.createCaller({ user: { openId: "router-integration-test", role: "user" } } as never);
    const submitted = await publicCaller.submit({
      customer: {
        name: "End-to-end verification",
        email: "router-integration@example.invalid",
        phone: "+0000000001",
      },
      intake: {
        serviceType: "conference",
        destination: "Integration test venue",
        travelDates: "Test dates",
        groupDetails: "10 delegates",
        budget: "Test budget",
        accommodation: "",
        activities: "",
        transport: "",
        venueRequirements: "Wi-Fi and projector",
        specialRequirements: "",
        readyForQuote: true,
      },
      conversation: [{ role: "user", content: "Integration test only." }],
      additionalComments: "This record is removed automatically after verification.",
    });
    temporaryRequestId = submitted.reference;

    const customerRequests = await publicCaller.mine();
    expect(customerRequests.find(request => request.id === submitted.reference)).toMatchObject({
      status: "new",
      customer: { email: "router-integration@example.invalid" },
    });

    const otherCustomerCaller = conciergeRouter.createCaller({ user: { openId: "different-customer", role: "user" } } as never);
    expect(await otherCustomerCaller.mine()).toHaveLength(0);

    const adminCaller = conciergeRouter.createCaller({ user: { role: "admin" } } as never);
    const teamList = await adminCaller.list();
    expect(teamList.find(request => request.id === submitted.reference)).toMatchObject({
      status: "new",
      customer: { email: "router-integration@example.invalid" },
    });

    const updated = await adminCaller.update({
      id: submitted.reference,
      status: "quotation_sent",
      teamNotes: "Verified by the end-to-end router integration test.",
    });

    expect(updated).toMatchObject({
      id: submitted.reference,
      status: "quotation_sent",
      teamNotes: "Verified by the end-to-end router integration test.",
    });
  }, 20_000);
});
