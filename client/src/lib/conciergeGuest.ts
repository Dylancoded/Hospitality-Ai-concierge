const DEFAULT_API_URL = "https://lightspacehq.com/agent-api";
const POLL_INTERVAL_MS = 500;
const MAX_POLL_ATTEMPTS = 40;

type GuestSessionResponse = {
  token: string;
  expires_at: string;
  max_questions: number;
  suggestions?: string[];
};

type GuestTaskResponse = {
  id?: string;
  task_id?: string;
  done: boolean;
  answer?: string;
  structured_attributes?: unknown;
  structuredAttributes?: unknown;
  attributes?: unknown;
  places?: unknown[];
  offers?: unknown[];
  suggestions?: string[];
};

export type ConciergeBriefAttributes = Partial<Record<
  "destination" | "travelDates" | "groupDetails" | "budget" | "transport" | "activities",
  string
>>;

export type ConciergeGuestReply = {
  response: string;
  attributes: ConciergeBriefAttributes;
  places: unknown[];
  offers: unknown[];
  suggestions: string[];
};

const briefAttributeAliases: Record<keyof ConciergeBriefAttributes, string[]> = {
  destination: ["destination", "location", "where"],
  travelDates: ["travelDates", "travel_dates", "dates", "date", "when"],
  groupDetails: ["groupDetails", "group_details", "pax", "travellers", "travelers", "guests", "groupSize", "group_size"],
  budget: ["budget", "spend", "priceRange"],
  transport: ["transport", "transportation", "transfers"],
  activities: ["activities", "experiences", "thingsToDo"],
};

function normalizeBriefAttributes(value: unknown): ConciergeBriefAttributes {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const record = value as Record<string, unknown>;
  const nested = record.structured_attributes ?? record.structuredAttributes ?? record.attributes ?? record.brief;
  const source = nested && typeof nested === "object" && !Array.isArray(nested)
    ? { ...record, ...(nested as Record<string, unknown>) }
    : record;
  const normalized: ConciergeBriefAttributes = {};

  for (const [field, aliases] of Object.entries(briefAttributeAliases) as [keyof ConciergeBriefAttributes, string[]][]) {
    const key = aliases.find(alias => source[alias] !== undefined && source[alias] !== null);
    if (!key) continue;
    const valueForField = source[key];
    if (typeof valueForField === "string" || typeof valueForField === "number") {
      const text = String(valueForField).trim();
      if (text) normalized[field] = text;
    }
  }

  return normalized;
}

export function parseConciergeBriefReply(answer: string) {
  const match = answer.match(/<btd_brief>\s*([\s\S]*?)\s*<\/btd_brief>/i);
  if (!match) return { response: answer, attributes: {} as ConciergeBriefAttributes };
  try {
    return {
      response: answer.replace(match[0], "").trim(),
      attributes: normalizeBriefAttributes(JSON.parse(match[1])),
    };
  } catch {
    return { response: answer.replace(match[0], "").trim(), attributes: {} as ConciergeBriefAttributes };
  }
}

let sessionPromise: Promise<GuestSessionResponse> | undefined;

function getConfig() {
  const key = import.meta.env.VITE_CONCIERGE_GUEST_KEY?.trim();
  const apiUrl = (import.meta.env.VITE_CONCIERGE_GUEST_API_URL || DEFAULT_API_URL).replace(/\/$/, "");
  if (!key) {
    throw new Error("The Concierge guest key has not been configured.");
  }
  return { key, apiUrl };
}

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`The Concierge guest API returned ${response.status}${body ? `: ${body.slice(0, 200)}` : ""}.`);
  }
  return response.json() as Promise<T>;
}

async function createSession(): Promise<GuestSessionResponse> {
  const { key, apiUrl } = getConfig();
  const response = await fetch(`${apiUrl}/guest/v1/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key }),
  });
  return readJson<GuestSessionResponse>(response);
}

async function getSession() {
  if (!sessionPromise) sessionPromise = createSession();
  try {
    return await sessionPromise;
  } catch (error) {
    sessionPromise = undefined;
    throw error;
  }
}

function delay(milliseconds: number) {
  return new Promise(resolve => window.setTimeout(resolve, milliseconds));
}

export async function askConciergeGuest(request: string): Promise<ConciergeGuestReply> {
  const { apiUrl } = getConfig();
  const session = await getSession();
  const idempotencyKey = crypto.randomUUID();
  const taskResponse = await fetch(`${apiUrl}/guest/v1/tasks`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${session.token}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({ request }),
  });
  const task = await readJson<GuestTaskResponse>(taskResponse);
  const taskId = task.id ?? task.task_id;
  if (!taskId) throw new Error("The Concierge did not return a task id.");

  let result = task;
  for (let attempt = 0; !result.done && attempt < MAX_POLL_ATTEMPTS; attempt += 1) {
    await delay(POLL_INTERVAL_MS);
    const pollResponse = await fetch(`${apiUrl}/guest/v1/tasks/${encodeURIComponent(taskId)}`, {
      headers: { Authorization: `Bearer ${session.token}` },
    });
    result = await readJson<GuestTaskResponse>(pollResponse);
  }
  if (!result.done) throw new Error("The Concierge took too long to respond. Please try again.");

  const answer = result.answer?.trim() || "The Concierge did not return an answer. Please try again.";
  const taggedBrief = parseConciergeBriefReply(answer);
  const attributes = {
    ...taggedBrief.attributes,
    ...normalizeBriefAttributes(result.attributes),
    ...normalizeBriefAttributes(result.structuredAttributes),
    ...normalizeBriefAttributes(result.structured_attributes),
  };

  return {
    response: taggedBrief.response,
    attributes,
    places: result.places ?? [],
    offers: result.offers ?? [],
    suggestions: result.suggestions ?? [],
  };
}

export function resetConciergeGuestSession() {
  sessionPromise = undefined;
}
