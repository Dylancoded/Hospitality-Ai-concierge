import { afterEach, describe, expect, it } from "vitest";
import { getFirebaseFirestore } from "./firebase";
import {
  deleteSavedTraveller,
  getCustomerProfile,
  listSavedTravellers,
  saveSavedTraveller,
  updateCustomerProfile,
} from "./customerStore";

const ownerOpenId = `customer-store-integration-${Date.now()}`;
let travellerId: string | null = null;

afterEach(async () => {
  if (travellerId) {
    await getFirebaseFirestore().collection("customerTravellers").doc(travellerId).delete();
    travellerId = null;
  }
  await getFirebaseFirestore().collection("customerProfiles").doc(ownerOpenId).delete();
});

describe("Firebase customer profile and saved traveller store", () => {
  it("persists an account profile and manages owned traveller details", async () => {
    const initial = await getCustomerProfile(ownerOpenId, { email: "owner@example.invalid", name: "Account Owner" });
    expect(initial.displayName).toBe("Account Owner");

    const profile = await updateCustomerProfile(ownerOpenId, {
      displayName: "Account Owner",
      phone: "+0000000002",
      company: "BTD Test Group",
      preferredContact: "whatsapp",
      homeCity: "Nairobi",
    }, { email: "owner@example.invalid", name: "Account Owner" });
    expect(profile.phone).toBe("+0000000002");
    expect((await getCustomerProfile(ownerOpenId, { email: "owner@example.invalid", name: "Account Owner" })).preferredContact).toBe("whatsapp");

    const traveller = await saveSavedTraveller(ownerOpenId, {
      fullName: "Nia Owner",
      travellerType: "adult",
      nationality: "Kenyan",
      dietaryRequirements: "Vegetarian",
      accessibilityNeeds: "",
      notes: "Prefers an aisle seat.",
    });
    travellerId = traveller.id;
    expect((await listSavedTravellers(ownerOpenId)).map(item => item.fullName)).toContain("Nia Owner");

    await expect(deleteSavedTraveller("different-owner", traveller.id)).rejects.toThrow("does not belong");
    await deleteSavedTraveller(ownerOpenId, traveller.id);
    travellerId = null;
    expect(await listSavedTravellers(ownerOpenId)).toHaveLength(0);
  }, 20_000);
});
