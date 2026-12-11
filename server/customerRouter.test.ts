import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  deleteSavedTraveller: vi.fn(),
  getCustomerProfile: vi.fn(),
  listSavedTravellers: vi.fn(),
  saveSavedTraveller: vi.fn(),
  updateCustomerProfile: vi.fn(),
}));

vi.mock("./customerStore", () => ({
  deleteSavedTraveller: mocks.deleteSavedTraveller,
  getCustomerProfile: mocks.getCustomerProfile,
  listSavedTravellers: mocks.listSavedTravellers,
  saveSavedTraveller: mocks.saveSavedTraveller,
  TRAVELLER_TYPES: ["adult", "child", "infant"],
  updateCustomerProfile: mocks.updateCustomerProfile,
}));

import { customerRouter } from "./routers/customer";

describe("customer profile and traveller router", () => {
  beforeEach(() => {
    Object.values(mocks).forEach(mock => mock.mockReset());
  });
  it("uses the authenticated account for profile and traveller reads", async () => {
    mocks.getCustomerProfile.mockResolvedValue({ id: "owner-1", ownerOpenId: "owner-1", displayName: "Amina", email: "amina@example.com", phone: "", company: "", preferredContact: "email", homeCity: "", updatedAt: Date.now() });
    mocks.listSavedTravellers.mockResolvedValue([]);
    const caller = customerRouter.createCaller({ user: { openId: "owner-1", email: "amina@example.com", name: "Amina", role: "user" } } as never);

    await caller.profile();
    await caller.travellers();

    expect(mocks.getCustomerProfile).toHaveBeenCalledWith("owner-1", { email: "amina@example.com", name: "Amina" });
    expect(mocks.listSavedTravellers).toHaveBeenCalledWith("owner-1");
  });

  it("passes traveller mutations through with ownership context", async () => {
    mocks.saveSavedTraveller.mockResolvedValue({ id: "traveller-1", ownerOpenId: "owner-2", fullName: "Nia", travellerType: "adult", nationality: "Kenyan", dietaryRequirements: "", accessibilityNeeds: "", notes: "", createdAt: 1, updatedAt: 1 });
    mocks.deleteSavedTraveller.mockResolvedValue(undefined);
    const caller = customerRouter.createCaller({ user: { openId: "owner-2", role: "user" } } as never);

    await caller.saveTraveller({ fullName: "Nia", travellerType: "adult", nationality: "Kenyan", dietaryRequirements: "", accessibilityNeeds: "", notes: "" });
    await caller.deleteTraveller({ id: "traveller-1" });

    expect(mocks.saveSavedTraveller).toHaveBeenCalledWith("owner-2", expect.objectContaining({ fullName: "Nia" }));
    expect(mocks.deleteSavedTraveller).toHaveBeenCalledWith("owner-2", "traveller-1");
  });

  it("blocks protected profile reads when the Firebase session is signed out", async () => {
    const caller = customerRouter.createCaller({ user: null } as never);

    await expect(caller.profile()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(mocks.getCustomerProfile).not.toHaveBeenCalled();
  });

  it("rejects incomplete profile names before reaching the store", async () => {
    const caller = customerRouter.createCaller({ user: { openId: "owner-3", role: "user" } } as never);

    await expect(caller.updateProfile({ displayName: "A", phone: "", company: "", preferredContact: "email", homeCity: "" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(mocks.updateCustomerProfile).not.toHaveBeenCalled();
  });
});
