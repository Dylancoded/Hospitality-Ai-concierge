import { HttpsError, type CallableRequest } from "firebase-functions/v2/https";
import { describe, expect, it } from "vitest";
import { assertDepartmentAccess, requireAuthenticated, type StaffActor } from "../src/auth.js";

function callableRequest(auth: CallableRequest<unknown>["auth"]): CallableRequest<unknown> {
  return { auth, data: {}, rawRequest: {} as CallableRequest<unknown>["rawRequest"] } as CallableRequest<unknown>;
}

describe("BTD Functions authorization", () => {
  it("rejects unauthenticated calls", () => {
    expect(() => requireAuthenticated(callableRequest(undefined))).toThrow(HttpsError);
  });

  it("constructs a customer actor from verified callable auth context", () => {
    const actor = requireAuthenticated(callableRequest({
      uid: "firebase-uid-1",
      token: { email: "customer@example.com", name: "Customer" },
    } as CallableRequest<unknown>["auth"]));
    expect(actor).toMatchObject({
      uid: "firebase-uid-1",
      email: "customer@example.com",
      name: "Customer",
    });
  });

  it("limits department staff while managers can access every department", () => {
    const staff: StaffActor = {
      uid: "staff-1",
      email: "tours@example.com",
      name: "Tours Staff",
      role: "staff",
      departments: ["tours"],
    };
    expect(() => assertDepartmentAccess(staff, "tours")).not.toThrow();
    expect(() => assertDepartmentAccess(staff, "events")).toThrow(HttpsError);

    const manager: StaffActor = { ...staff, role: "manager", departments: [] };
    expect(() => assertDepartmentAccess(manager, "events")).not.toThrow();
  });
});
