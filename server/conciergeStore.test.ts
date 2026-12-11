import { describe, expect, it } from "vitest";
import { isRequestStatus, REQUEST_STATUSES } from "./conciergeStore";

describe("concierge request workflow", () => {
  it("exposes the complete human-review status journey", () => {
    expect(REQUEST_STATUSES).toEqual([
      "new",
      "under_review",
      "contacted",
      "negotiating",
      "quotation_sent",
      "confirmed",
      "completed",
      "cancelled",
    ]);
  });

  it("accepts only supported request statuses", () => {
    expect(isRequestStatus("quotation_sent")).toBe(true);
    expect(isRequestStatus("awaiting_payment")).toBe(false);
  });
});
