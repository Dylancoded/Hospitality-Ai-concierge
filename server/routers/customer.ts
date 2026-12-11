import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  deleteSavedTraveller,
  getCustomerProfile,
  listSavedTravellers,
  saveSavedTraveller,
  TRAVELLER_TYPES,
  updateCustomerProfile,
} from "../customerStore";

const profileSchema = z.object({
  displayName: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(50),
  company: z.string().trim().max(160),
  preferredContact: z.enum(["email", "phone", "whatsapp"]),
  homeCity: z.string().trim().max(120),
});

const travellerSchema = z.object({
  id: z.string().min(1).optional(),
  fullName: z.string().trim().min(2).max(120),
  travellerType: z.enum(TRAVELLER_TYPES),
  nationality: z.string().trim().max(120),
  dietaryRequirements: z.string().trim().max(500),
  accessibilityNeeds: z.string().trim().max(500),
  notes: z.string().trim().max(1_000),
});

export const customerRouter = router({
  profile: protectedProcedure.query(({ ctx }) =>
    getCustomerProfile(ctx.user.openId, { email: ctx.user.email, name: ctx.user.name })
  ),
  updateProfile: protectedProcedure.input(profileSchema).mutation(({ ctx, input }) =>
    updateCustomerProfile(ctx.user.openId, input, { email: ctx.user.email, name: ctx.user.name })
  ),
  travellers: protectedProcedure.query(({ ctx }) => listSavedTravellers(ctx.user.openId)),
  saveTraveller: protectedProcedure.input(travellerSchema).mutation(({ ctx, input }) =>
    saveSavedTraveller(ctx.user.openId, input)
  ),
  deleteTraveller: protectedProcedure.input(z.object({ id: z.string().min(1) })).mutation(({ ctx, input }) =>
    deleteSavedTraveller(ctx.user.openId, input.id).then(() => ({ success: true as const })),
  ),
});
