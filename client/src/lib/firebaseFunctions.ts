import { connectFunctionsEmulator, getFunctions, httpsCallable } from "firebase/functions";
import { firebaseApp } from "./firebaseAuth";

export const BTD_FUNCTIONS_REGION = "us-central1";

export const firebaseFunctions = getFunctions(firebaseApp, BTD_FUNCTIONS_REGION);

if (import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true") {
  connectFunctionsEmulator(firebaseFunctions, "127.0.0.1", 5001);
}

type CallableResult<T> = { data: T };

async function invoke<TInput, TOutput>(name: string, input: TInput): Promise<TOutput> {
  const callable = httpsCallable<TInput, TOutput>(firebaseFunctions, name);
  const result = await callable(input) as CallableResult<TOutput>;
  return result.data;
}

export type BriefApiInput = {
  idempotencyKey: string;
  customer: { name: string; email: string; phone: string };
  intake: Record<string, unknown>;
  conversation?: Array<{ role: "user" | "assistant"; content: string }>;
  additionalComments?: string;
  travellers?: Array<Record<string, unknown>>;
};

export type ContactBriefApiInput = Pick<BriefApiInput, "idempotencyKey" | "customer" | "intake" | "additionalComments" | "conversation">;

export type BriefStatus =
  | "new"
  | "under_review"
  | "contacted"
  | "negotiating"
  | "quotation_sent"
  | "confirmed"
  | "completed"
  | "cancelled";

export type BriefDepartment = "tours" | "events" | "catering" | "consulting" | "reservations";

export type ConciergeBriefRecord = {
  id: string;
  ownerOpenId: string;
  status: BriefStatus;
  customer: { name: string; email: string; phone: string };
  intake: {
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
  conversation: Array<{ role: "user" | "assistant"; content: string }>;
  additionalComments: string;
  teamNotes: string;
  quotation: {
    title: string;
    summary: string;
    amount: string;
    currency: string;
    validUntil: string;
    includedItems: string[];
    notes: string;
  } | null;
  assignedDepartment?: BriefDepartment;
  assignedToUid?: string | null;
  assignedToName?: string | null;
  priority?: "low" | "normal" | "high" | "urgent";
  version?: number;
  submittedAt: number;
  updatedAt: number;
};

export type BriefQuotationApiInput = NonNullable<ConciergeBriefRecord["quotation"]>;

export type UpdateBriefApiInput = {
  briefId: string;
  expectedVersion: number;
  status?: BriefStatus;
  assignedToUid?: string | null;
  assignedToName?: string | null;
  priority?: "low" | "normal" | "high" | "urgent";
  teamNotes?: string;
  quotation?: BriefQuotationApiInput | null;
};

export type ConciergeChatApiInput = {
  conversationId?: string | null;
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  intake: Record<string, unknown>;
};

export type ConciergeChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export const btdFunctionsApi = {
  conciergeChat: (input: ConciergeChatApiInput) =>
    invoke<ConciergeChatApiInput, { conversationId: string; response: string; intake: Record<string, unknown> }>("aiconcierge", input),
  createBrief: (input: BriefApiInput) =>
    invoke<BriefApiInput, { brief: Record<string, unknown>; emailQueued: boolean }>("createBrief", input),
  submitContactBrief: (input: ContactBriefApiInput) =>
    invoke<ContactBriefApiInput, { reference: string; emailQueued: boolean }>("submitContactBrief", input),
  submitConciergeBrief: (input: ContactBriefApiInput) =>
    invoke<ContactBriefApiInput, { reference: string; emailQueued: boolean }>("submitConciergeBrief", input),
  getMyBriefs: () =>
    invoke<Record<string, never>, { briefs: Array<Record<string, unknown>> }>("getMyBriefs", {}),
  listBriefs: (input: { department?: BriefDepartment; status?: BriefStatus; limit?: number } = {}) =>
    invoke<typeof input, { briefs: ConciergeBriefRecord[] }>("listBriefs", input),
  updateBrief: (input: UpdateBriefApiInput) =>
    invoke<UpdateBriefApiInput, { brief: ConciergeBriefRecord; emailQueued: boolean }>("updateBrief", input),
  createOrderFromBrief: (input: Record<string, unknown>) =>
    invoke<Record<string, unknown>, { order: Record<string, unknown> }>("createOrderFromBrief", input),
  getMyOrders: () =>
    invoke<Record<string, never>, { orders: Array<Record<string, unknown>> }>("getMyOrders", {}),
  listOrders: () =>
    invoke<Record<string, never>, { orders: Array<Record<string, unknown>> }>("listOrders", {}),
  updateOrder: (input: Record<string, unknown>) =>
    invoke<Record<string, unknown>, { order: Record<string, unknown> }>("updateOrder", input),
  claimManagerAccess: () =>
    invoke<Record<string, never>, { profile: Record<string, unknown>; refreshTokenRequired: boolean }>("claimManagerAccess", {}),
  getStaffContext: () =>
    invoke<Record<string, never>, { staff: Record<string, unknown> }>("getStaffContext", {}),
  listStaffProfiles: () =>
    invoke<Record<string, never>, { staff: Array<Record<string, unknown>> }>("listStaffProfiles", {}),
  upsertStaffProfile: (input: Record<string, unknown>) =>
    invoke<Record<string, unknown>, { profile: Record<string, unknown>; created: boolean; inviteQueued: boolean }>("upsertStaffProfile", input),
};
