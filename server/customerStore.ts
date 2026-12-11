import { getFirebaseFirestore } from "./firebase";

export const TRAVELLER_TYPES = ["adult", "child", "infant"] as const;
export type TravellerType = (typeof TRAVELLER_TYPES)[number];

export type CustomerProfile = {
  id: string;
  ownerOpenId: string;
  displayName: string;
  email: string;
  phone: string;
  company: string;
  preferredContact: "email" | "phone" | "whatsapp";
  homeCity: string;
  updatedAt: number;
};

export type CustomerProfileInput = Omit<CustomerProfile, "id" | "ownerOpenId" | "email" | "updatedAt">;

export type SavedTraveller = {
  id: string;
  ownerOpenId: string;
  fullName: string;
  travellerType: TravellerType;
  nationality: string;
  dietaryRequirements: string;
  accessibilityNeeds: string;
  notes: string;
  createdAt: number;
  updatedAt: number;
};

export type SavedTravellerInput = Omit<SavedTraveller, "id" | "ownerOpenId" | "createdAt" | "updatedAt"> & { id?: string };
export type SavedTravellerSummary = Pick<SavedTraveller, "id" | "fullName" | "travellerType" | "nationality" | "dietaryRequirements" | "accessibilityNeeds" | "notes">;

const PROFILE_COLLECTION = "customerProfiles";
const TRAVELLER_COLLECTION = "customerTravellers";

function toProfile(id: string, data: Record<string, unknown>, identity: { email?: string | null; name?: string | null }): CustomerProfile {
  return {
    id,
    ownerOpenId: String(data.ownerOpenId ?? id),
    displayName: String(data.displayName ?? identity.name ?? ""),
    email: String(data.email ?? identity.email ?? ""),
    phone: String(data.phone ?? ""),
    company: String(data.company ?? ""),
    preferredContact: data.preferredContact === "phone" || data.preferredContact === "whatsapp" ? data.preferredContact : "email",
    homeCity: String(data.homeCity ?? ""),
    updatedAt: Number(data.updatedAt ?? Date.now()),
  };
}

function toTraveller(id: string, data: Record<string, unknown>): SavedTraveller {
  return {
    id,
    ownerOpenId: String(data.ownerOpenId ?? ""),
    fullName: String(data.fullName ?? ""),
    travellerType: TRAVELLER_TYPES.includes(data.travellerType as TravellerType) ? data.travellerType as TravellerType : "adult",
    nationality: String(data.nationality ?? ""),
    dietaryRequirements: String(data.dietaryRequirements ?? ""),
    accessibilityNeeds: String(data.accessibilityNeeds ?? ""),
    notes: String(data.notes ?? ""),
    createdAt: Number(data.createdAt ?? Date.now()),
    updatedAt: Number(data.updatedAt ?? Date.now()),
  };
}

export async function getCustomerProfile(
  ownerOpenId: string,
  identity: { email?: string | null; name?: string | null }
): Promise<CustomerProfile> {
  const document = getFirebaseFirestore().collection(PROFILE_COLLECTION).doc(ownerOpenId);
  const snapshot = await document.get();
  return snapshot.exists
    ? toProfile(snapshot.id, snapshot.data() as Record<string, unknown>, identity)
    : {
        id: ownerOpenId,
        ownerOpenId,
        displayName: identity.name ?? "",
        email: identity.email ?? "",
        phone: "",
        company: "",
        preferredContact: "email",
        homeCity: "",
        updatedAt: Date.now(),
      };
}

export async function updateCustomerProfile(
  ownerOpenId: string,
  input: CustomerProfileInput,
  identity: { email?: string | null; name?: string | null }
): Promise<CustomerProfile> {
  const document = getFirebaseFirestore().collection(PROFILE_COLLECTION).doc(ownerOpenId);
  const existing = await document.get();
  const now = Date.now();
  const current = existing.exists ? toProfile(document.id, existing.data() as Record<string, unknown>, identity) : null;
  const record: CustomerProfile = {
    id: ownerOpenId,
    ownerOpenId,
    displayName: input.displayName.trim() || current?.displayName || identity.name || "",
    email: identity.email ?? current?.email ?? "",
    phone: input.phone.trim(),
    company: input.company.trim(),
    preferredContact: input.preferredContact,
    homeCity: input.homeCity.trim(),
    updatedAt: now,
  };
  await document.set(record, { merge: true });
  return record;
}

export async function listSavedTravellers(ownerOpenId: string): Promise<SavedTraveller[]> {
  const snapshot = await getFirebaseFirestore()
    .collection(TRAVELLER_COLLECTION)
    .where("ownerOpenId", "==", ownerOpenId)
    .get();
  return snapshot.docs
    .map(document => toTraveller(document.id, document.data() as Record<string, unknown>))
    .sort((a, b) => a.fullName.localeCompare(b.fullName));
}

export async function saveSavedTraveller(ownerOpenId: string, input: SavedTravellerInput): Promise<SavedTraveller> {
  const collection = getFirebaseFirestore().collection(TRAVELLER_COLLECTION);
  const document = input.id ? collection.doc(input.id) : collection.doc();
  const existing = await document.get();
  if (existing.exists) {
    const existingOwner = String((existing.data() as Record<string, unknown>).ownerOpenId ?? "");
    if (existingOwner !== ownerOpenId) throw new Error("This traveller does not belong to the signed-in customer.");
  }
  const now = Date.now();
  const current = existing.exists ? toTraveller(document.id, existing.data() as Record<string, unknown>) : null;
  const record: SavedTraveller = {
    id: document.id,
    ownerOpenId,
    fullName: input.fullName.trim(),
    travellerType: input.travellerType,
    nationality: input.nationality.trim(),
    dietaryRequirements: input.dietaryRequirements.trim(),
    accessibilityNeeds: input.accessibilityNeeds.trim(),
    notes: input.notes.trim(),
    createdAt: current?.createdAt ?? now,
    updatedAt: now,
  };
  await document.set(record);
  return record;
}

export async function deleteSavedTraveller(ownerOpenId: string, id: string): Promise<void> {
  const document = getFirebaseFirestore().collection(TRAVELLER_COLLECTION).doc(id);
  const snapshot = await document.get();
  if (!snapshot.exists) return;
  const existingOwner = String((snapshot.data() as Record<string, unknown>).ownerOpenId ?? "");
  if (existingOwner !== ownerOpenId) throw new Error("This traveller does not belong to the signed-in customer.");
  await document.delete();
}
