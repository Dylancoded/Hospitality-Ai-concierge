import { getFirebaseFirestore } from "./firebase";
import type { SavedTravellerSummary } from "./customerStore";

export const REQUEST_STATUSES = [
  "new",
  "under_review",
  "contacted",
  "negotiating",
  "quotation_sent",
  "confirmed",
  "completed",
  "cancelled",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export type ConciergeMessage = {
  role: "user" | "assistant";
  content: string;
};

export type ConciergeIntake = {
  serviceType: "travel" | "conference" | "event" | "accommodation" | "transport" | "consulting" | "catering";
  destination: string;
  travelDates: string;
  groupDetails: string;
  budget: string;
  accommodation: string;
  activities: string;
  transport: string;
  venueRequirements: string;
  specialRequirements: string;
  readyForQuote: boolean;
};

export type CustomerContact = {
  name: string;
  email: string;
  phone: string;
};

export type CustomerQuotation = {
  title: string;
  summary: string;
  amount: string;
  currency: string;
  validUntil: string;
  includedItems: string[];
  notes: string;
};

export type ConciergeRequestRecord = {
  id: string;
  ownerOpenId: string;
  status: RequestStatus;
  customer: CustomerContact;
  intake: ConciergeIntake;
  conversation: ConciergeMessage[];
  additionalComments: string;
  teamNotes: string;
  quotation: CustomerQuotation | null;
  travellers: SavedTravellerSummary[];
  submittedAt: number;
  updatedAt: number;
};

export type CustomerConciergeRequest = Omit<ConciergeRequestRecord, "ownerOpenId" | "teamNotes">;

const COLLECTION_NAME = "conciergeRequests";

function toRecord(id: string, data: Record<string, unknown>): ConciergeRequestRecord {
  return {
    id,
    ownerOpenId: String(data.ownerOpenId ?? ""),
    status: data.status as RequestStatus,
    customer: data.customer as CustomerContact,
    intake: data.intake as ConciergeIntake,
    conversation: data.conversation as ConciergeMessage[],
    additionalComments: String(data.additionalComments ?? ""),
    teamNotes: String(data.teamNotes ?? ""),
    quotation: data.quotation ? data.quotation as CustomerQuotation : null,
    travellers: Array.isArray(data.travellers) ? data.travellers as SavedTravellerSummary[] : [],
    submittedAt: Number(data.submittedAt),
    updatedAt: Number(data.updatedAt),
  };
}

export function isRequestStatus(value: string): value is RequestStatus {
  return REQUEST_STATUSES.includes(value as RequestStatus);
}

export async function createConciergeRequest(input: {
  ownerOpenId: string;
  customer: CustomerContact;
  intake: ConciergeIntake;
  conversation: ConciergeMessage[];
  additionalComments: string;
  travellers?: SavedTravellerSummary[];
}): Promise<ConciergeRequestRecord> {
  const firestore = getFirebaseFirestore();
  const document = firestore.collection(COLLECTION_NAME).doc();
  const now = Date.now();
  const record: ConciergeRequestRecord = {
    id: document.id,
    ownerOpenId: input.ownerOpenId,
    status: "new",
    customer: input.customer,
    intake: input.intake,
    conversation: input.conversation,
    additionalComments: input.additionalComments,
    teamNotes: "",
    quotation: null,
    travellers: input.travellers ?? [],
    submittedAt: now,
    updatedAt: now,
  };

  await document.set(record);
  return record;
}

export async function listConciergeRequests(): Promise<ConciergeRequestRecord[]> {
  const firestore = getFirebaseFirestore();
  const snapshot = await firestore
    .collection(COLLECTION_NAME)
    .orderBy("submittedAt", "desc")
    .get();

  return snapshot.docs.map(document =>
    toRecord(document.id, document.data() as Record<string, unknown>)
  );
}

export async function listCustomerConciergeRequests(ownerOpenId: string): Promise<CustomerConciergeRequest[]> {
  const firestore = getFirebaseFirestore();
  const snapshot = await firestore
    .collection(COLLECTION_NAME)
    .where("ownerOpenId", "==", ownerOpenId)
    .get();

  return snapshot.docs
    .map(document => toRecord(document.id, document.data() as Record<string, unknown>))
    .sort((a, b) => b.submittedAt - a.submittedAt)
    .map(request => ({
      id: request.id,
      status: request.status,
      customer: request.customer,
      intake: request.intake,
      conversation: request.conversation,
      additionalComments: request.additionalComments,
      quotation: request.quotation,
      travellers: request.travellers,
      submittedAt: request.submittedAt,
      updatedAt: request.updatedAt,
    }));
}

export async function updateConciergeRequest(
  id: string,
  update: Partial<Pick<ConciergeRequestRecord, "status" | "teamNotes" | "quotation">> &
    Pick<ConciergeRequestRecord, "status" | "teamNotes">
): Promise<ConciergeRequestRecord> {
  const firestore = getFirebaseFirestore();
  const document = firestore.collection(COLLECTION_NAME).doc(id);
  const updatedAt = Date.now();
  const updatePayload: Record<string, unknown> = {
    status: update.status,
    teamNotes: update.teamNotes,
    updatedAt,
  };
  if (update.quotation !== undefined) updatePayload.quotation = update.quotation;
  await document.update(updatePayload);
  const snapshot = await document.get();

  if (!snapshot.exists) {
    throw new Error("The concierge request could not be found.");
  }

  return toRecord(snapshot.id, snapshot.data() as Record<string, unknown>);
}
