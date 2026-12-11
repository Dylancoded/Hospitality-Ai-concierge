import { z } from "zod";
import { invokeLLM, listLLMModels } from "../_core/llm";
import { notifyOwner } from "../_core/notification";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { listSavedTravellers } from "../customerStore";
import { buildQuotationEmail, buildRequestAlert, sendBtdMail } from "../btdEmail";
import {
  createConciergeRequest,
  listConciergeRequests,
  listCustomerConciergeRequests,
  REQUEST_STATUSES,
  updateConciergeRequest,
} from "../conciergeStore";

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(2_000),
});

const intakeSchema = z.object({
  serviceType: z.enum(["travel", "conference", "event", "accommodation", "transport", "consulting", "catering"]),
  destination: z.string().max(160),
  travelDates: z.string().max(160),
  groupDetails: z.string().max(160),
  budget: z.string().max(160),
  accommodation: z.string().max(400),
  activities: z.string().max(400),
  transport: z.string().max(400),
  venueRequirements: z.string().max(500),
  specialRequirements: z.string().max(500),
  readyForQuote: z.boolean(),
});

const statusSchema = z.enum(REQUEST_STATUSES);

const quotationSchema = z.object({
  title: z.string().trim().min(1).max(160),
  summary: z.string().trim().max(1_200),
  amount: z.string().trim().max(80),
  currency: z.string().trim().max(12),
  validUntil: z.string().trim().max(80),
  includedItems: z.array(z.string().trim().min(1).max(200)).max(20),
  notes: z.string().trim().max(2_000),
});

const intakeJsonSchema = {
  type: "object",
  properties: {
    serviceType: { type: "string", enum: ["travel", "conference", "event", "accommodation", "transport", "consulting", "catering"] },
    destination: { type: "string" },
    travelDates: { type: "string" },
    groupDetails: { type: "string" },
    budget: { type: "string" },
    accommodation: { type: "string" },
    activities: { type: "string" },
    transport: { type: "string" },
    venueRequirements: { type: "string" },
    specialRequirements: { type: "string" },
    readyForQuote: { type: "boolean" },
  },
  required: [
    "serviceType",
    "destination",
    "travelDates",
    "groupDetails",
    "budget",
    "accommodation",
    "activities",
    "transport",
    "venueRequirements",
    "specialRequirements",
    "readyForQuote",
  ],
  additionalProperties: false,
};

const aiReplySchema = z.object({
  response: z.string().min(1).max(1_200),
  intake: intakeSchema,
});

const conciergeSystemPrompt = `You are the BTD Hospitality Experiences Travel Concierge, a warm and precise Kenyan travel and hospitality consultant. Help a website visitor shape a travel, accommodation, picnic, activity, transport, conference, event, catering, or consulting brief.

Use the conversation and existing intake to infer the service type and collect only the next most relevant details. For travel, prioritise destination, dates or duration, group size, budget, accommodation, activities, and transport where relevant. For conferences, prioritise dates, delegate count, destination, venue setup, AV/Wi-Fi, food, accommodation, transport, and budget. For catering, prioritise guest count, menu style, dietary needs, service format, venue, event date, and budget. For consulting, prioritise the client’s goals, business context, scope, timeline, stakeholders, and desired outcomes. Ask no more than one concise follow-up question at a time.

Never claim that a hotel, venue, activity, price, or availability is verified or confirmed. Do not invent supplier names, recommendations, quoted prices, availability, live inventory, or booking confirmations. State that all options are subject to BTD team verification, supplier availability, and final quotation. Mark readyForQuote true when the visitor has supplied enough information for the BTD team to prepare a meaningful quotation, but still invite them to submit their request if they want human help sooner.

Return a short, professional response in plain language and a complete intake object. Preserve known details; use empty strings for unknown details.`;

async function selectConciergeModel() {
  const { data: models } = await listLLMModels();
  return (
    models.find(model => model.id === "gpt-5-mini")?.id ??
    models.find(model => model.id.startsWith("gpt-5"))?.id ??
    models[0]?.id
  );
}

export const conciergeRouter = router({
  chat: publicProcedure
    .input(z.object({ messages: z.array(messageSchema).min(1).max(16), intake: intakeSchema }))
    .mutation(async ({ input }) => {
      const model = await selectConciergeModel();
      if (!model) {
        throw new Error("No AI model is currently available for the concierge.");
      }

      const response = await invokeLLM({
        model,
        messages: [
          { role: "system", content: conciergeSystemPrompt },
          {
            role: "user",
            content: `Current intake:\n${JSON.stringify(input.intake)}\n\nConversation:\n${input.messages
              .map(message => `${message.role.toUpperCase()}: ${message.content}`)
              .join("\n")}`,
          },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "btd_concierge_reply",
            strict: true,
            schema: {
              type: "object",
              properties: {
                response: { type: "string" },
                intake: intakeJsonSchema,
              },
              required: ["response", "intake"],
              additionalProperties: false,
            },
          },
        },
      });

      const rawReply = response.choices[0]?.message.content;
      if (typeof rawReply !== "string") {
        throw new Error("The concierge did not return a usable response.");
      }

      return aiReplySchema.parse(JSON.parse(rawReply));
    }),
  submit: protectedProcedure
    .input(
      z.object({
        customer: z.object({
          name: z.string().trim().min(2).max(120),
          email: z.string().trim().email().max(320),
          phone: z.string().trim().min(6).max(50),
        }),
        intake: intakeSchema,
        conversation: z.array(messageSchema).max(24),
        additionalComments: z.string().trim().max(2_000),
        travellerIds: z.array(z.string().min(1)).max(10).default([]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const savedTravellers = input.travellerIds.length ? await listSavedTravellers(ctx.user.openId) : [];
      const selectedIds = new Set(input.travellerIds);
      const travellers = savedTravellers
        .filter(traveller => traveller.ownerOpenId === ctx.user.openId && selectedIds.has(traveller.id))
        .map(({ ownerOpenId: _ownerOpenId, createdAt: _createdAt, updatedAt: _updatedAt, ...summary }) => summary);
      const request = await createConciergeRequest({
        ownerOpenId: ctx.user.openId,
        customer: input.customer,
        intake: input.intake,
        conversation: input.conversation,
        additionalComments: input.additionalComments,
        travellers,
      });
      const alertContent = `${request.customer.name} submitted a ${request.intake.serviceType} request${
        request.intake.destination ? ` for ${request.intake.destination}` : ""
      }. Open the BTD concierge dashboard to review the full brief.`;
      const notificationDelivered = await notifyOwner({
        title: "New BTD Concierge request",
        content: alertContent,
      }).catch(() => false);
      const departmentEmailDelivered = await sendBtdMail(buildRequestAlert(request));

      return { reference: request.id, notificationDelivered, departmentEmailDelivered };
    }),
  mine: protectedProcedure.query(async ({ ctx }) => listCustomerConciergeRequests(ctx.user.openId)),
  list: adminProcedure.query(async () => listConciergeRequests()),
  update: adminProcedure
    .input(z.object({
      id: z.string().min(1),
      status: statusSchema,
      teamNotes: z.string().max(4_000),
      quotation: quotationSchema.nullable().optional(),
    }))
    .mutation(async ({ input }) => {
      const updated = await updateConciergeRequest(input.id, input);
      if (input.quotation) await sendBtdMail(buildQuotationEmail(updated, input.quotation));
      return updated;
    }),
});
