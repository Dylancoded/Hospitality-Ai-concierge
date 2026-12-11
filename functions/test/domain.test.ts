import { describe, expect, it } from "vitest";
import {
  canTransitionOrder,
  createBriefSchema,
  departmentForService,
  updateOrderSchema,
} from "../src/domain.js";

describe("BTD Functions domain", () => {
  it.each([
    ["travel", "tours"],
    ["conference", "events"],
    ["event", "events"],
    ["catering", "catering"],
    ["consulting", "consulting"],
    ["accommodation", "reservations"],
    ["transport", "reservations"],
  ] as const)("routes %s briefs to %s", (serviceType, department) => {
    expect(departmentForService(serviceType)).toBe(department);
  });

  it("accepts a valid authenticated brief payload contract", () => {
    const parsed = createBriefSchema.parse({
      idempotencyKey: "request-123456",
      customer: { name: "Amina Kamau", email: "amina@example.com", phone: "+254700000000" },
      intake: { serviceType: "travel" },
    });
    expect(parsed.intake.destination).toBe("");
    expect(parsed.conversation).toEqual([]);
    expect(parsed.travellers).toEqual([]);
  });

  it("rejects malformed customer email addresses", () => {
    expect(() => createBriefSchema.parse({
      idempotencyKey: "request-123456",
      customer: { name: "Amina Kamau", email: "not-an-email", phone: "+254700000000" },
      intake: { serviceType: "travel" },
    })).toThrow();
  });

  it("allows forward order transitions and blocks terminal-state reopening", () => {
    expect(canTransitionOrder("draft", "quotation_sent")).toBe(true);
    expect(canTransitionOrder("quotation_sent", "confirmed")).toBe(true);
    expect(canTransitionOrder("in_progress", "completed")).toBe(true);
    expect(canTransitionOrder("completed", "in_progress")).toBe(false);
    expect(canTransitionOrder("cancelled", "draft")).toBe(false);
  });

  it("requires optimistic-concurrency versions for order updates", () => {
    expect(() => updateOrderSchema.parse({ orderId: "order-1", status: "confirmed" })).toThrow();
    expect(updateOrderSchema.parse({
      orderId: "order-1",
      expectedVersion: 2,
      status: "confirmed",
    }).expectedVersion).toBe(2);
  });
});
