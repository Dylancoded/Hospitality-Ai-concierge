import { getFirestore } from "firebase-admin/firestore";
import { defineSecret, defineString } from "firebase-functions/params";
import { HttpsError, type CallableRequest } from "firebase-functions/v2/https";
import { requireAuthenticated } from "./auth.js";
import { conciergechatSchema, conciergeIntakeSchema, conciergeMessageSchema } from "./domain.js";
import { parseInput } from "./errors.js";

// Secrets & Environment Configuration
export const conciergeModelApiKey = defineSecret("CONCIERGE_MODEL_API_KEY");
export const conciergeModelApiUrl = defineString("CONCIERGE_MODEL_API_URL", {
  default: "https://api.lightspacehq.com/v1/chat/completions",
});
const conciergeModel = defineString("CONCIERGE_MODEL", { default: "qwen3-4b-instruct" });

type ConciergeModelConfig = {
  apiKey: string;
  apiUrl: string;
  model: string;
};

let modelConfig: ConciergeModelConfig | undefined;

function loadModelConfig(): ConciergeModelConfig {
  return {
    apiKey: conciergeModelApiKey.value(),
    apiUrl: conciergeModelApiUrl.value().trim(),
    model: conciergeModel.value(),
  };
}

const responseSchema = conciergeIntakeSchema.extend({ response: conciergeMessageSchema.shape.content });

const SYSTEM_PROMPT = `You are the BTD Hospitality Experiences Concierge, a warm and precise Kenyan travel and hospitality consultant. Help the customer refine a travel, accommodation, transport, conference, event, catering, or consulting request. Ask no more than one concise follow-up question at a time. Never claim that pricing, availability, suppliers, venues, or bookings are confirmed. Preserve known intake values and return JSON containing response plus every intake field.`;

type OpenAiCompatibleResponse = {
  choices?: Array<{ message?: { content?: unknown } }>;
};

async function generateReply(messages: Array<{ role: "user" | "assistant"; content: string }>, intake: unknown) {
  modelConfig ??= loadModelConfig();
  const config = modelConfig;
  const url = config.apiUrl;
  if (!url) {
    throw new HttpsError(
      "failed-precondition",
      "The Concierge model endpoint has not been configured for Firebase Functions.",
    );
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
        model: config.model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Current intake:\n${JSON.stringify(intake)}` },
        ...messages,
      ],
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const providerBody = await response.text();
    console.error("[Concierge] Lightspace request failed", response.status, providerBody.slice(0, 1_000));
    const message = response.status === 401
      ? "The Concierge provider key is invalid or revoked."
      : response.status === 404
        ? "The Concierge model or endpoint was not found."
        : response.status === 429
          ? "The Concierge provider daily allowance has been reached."
          : response.status === 503
            ? "The Concierge provider has no capacity for this model right now."
            : "The Concierge provider is temporarily unavailable.";
    throw new HttpsError("unavailable", message);
  }

  const payload = await response.json() as OpenAiCompatibleResponse;
  const content = payload.choices?.[0]?.message?.content;
  if (typeof content !== "string") {
    throw new HttpsError("internal", "The Concierge returned an invalid response.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new HttpsError("internal", "The Concierge returned unreadable response data.");
  }
  return parseInput(responseSchema, parsed);
}

export async function conciergechatHandler(request: CallableRequest<unknown>) {
  const actor = requireAuthenticated(request);
  const input = parseInput(conciergechatSchema, request.data);
  const reply = await generateReply(input.messages, input.intake);
  const firestore = getFirestore();
  const ref = input.conversationId
    ? firestore.collection("conciergeConversations").doc(input.conversationId)
    : firestore.collection("conciergeConversations").doc();
  const now = Date.now();

  await firestore.runTransaction(async transaction => {
    const snapshot = await transaction.get(ref);
    if (snapshot.exists && snapshot.data()?.ownerOpenId !== actor.uid) {
      throw new HttpsError("permission-denied", "This conversation belongs to another customer.");
    }
    transaction.set(ref, {
      ownerOpenId: actor.uid,
      customerEmail: actor.email,
      messages: [
        ...input.messages,
        { role: "assistant", content: reply.response },
      ],
      intake: {
        serviceType: reply.serviceType,
        destination: reply.destination,
        travelDates: reply.travelDates,
        groupDetails: reply.groupDetails,
        budget: reply.budget,
        accommodation: reply.accommodation,
        activities: reply.activities,
        transport: reply.transport,
        venueRequirements: reply.venueRequirements,
        specialRequirements: reply.specialRequirements,
        readyForQuote: reply.readyForQuote,
      },
      createdAt: snapshot.exists ? snapshot.data()?.createdAt ?? now : now,
      updatedAt: now,
    }, { merge: true });
  });

  return {
    conversationId: ref.id,
    response: reply.response,
    intake: {
      serviceType: reply.serviceType,
      destination: reply.destination,
      travelDates: reply.travelDates,
      groupDetails: reply.groupDetails,
      budget: reply.budget,
      accommodation: reply.accommodation,
      activities: reply.activities,
      transport: reply.transport,
      venueRequirements: reply.venueRequirements,
      specialRequirements: reply.specialRequirements,
      readyForQuote: reply.readyForQuote,
    },
  };
}
