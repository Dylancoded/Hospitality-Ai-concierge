import { afterEach, describe, expect, it } from "vitest";
import {
  createConciergeRequest,
  listConciergeRequests,
  updateConciergeRequest,
} from "./conciergeStore";
import { getFirebaseFirestore } from "./firebase";

let temporaryRequestId: string | null = null;

afterEach(async () => {
  if (!temporaryRequestId) return;
  await getFirebaseFirestore().collection("conciergeRequests").doc(temporaryRequestId).delete();
  temporaryRequestId = null;
});

describe("Firebase concierge request handover", () => {
  it("persists, retrieves, and updates a request without retaining test data", async () => {
    const created = await createConciergeRequest({
      ownerOpenId: "store-integration-test",
      customer: {
        name: "Integration verification",
        email: "integration-test@example.invalid",
        phone: "+0000000000",
      },
      intake: {
        serviceType: "travel",
        destination: "Integration test route",
        travelDates: "Test dates",
        groupDetails: "1 tester",
        budget: "Test budget",
        accommodation: "",
        activities: "",
        transport: "",
        venueRequirements: "",
        specialRequirements: "",
        readyForQuote: true,
      },
      conversation: [{ role: "user", content: "Integration test only." }],
      additionalComments: "This temporary record is deleted after the test.",
    });
    temporaryRequestId = created.id;

    const listed = await listConciergeRequests();
    expect(listed.find(request => request.id === created.id)).toMatchObject({
      status: "new",
      customer: { email: "integration-test@example.invalid" },
    });

    const updated = await updateConciergeRequest(created.id, {
      status: "under_review",
      teamNotes: "Verified by the automated integration check.",
    });

    expect(updated).toMatchObject({
      id: created.id,
      status: "under_review",
      teamNotes: "Verified by the automated integration check.",
    });
  }, 20_000);
});
