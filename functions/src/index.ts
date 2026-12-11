import { initializeApp } from "firebase-admin/app";
import { setGlobalOptions } from "firebase-functions/v2";
import { onCall, onRequest, type CallableOptions, type CallableRequest } from "firebase-functions/v2/https";
import {
  createBriefHandler,
  getMyBriefsHandler,
  listBriefsHandler,
  submitConciergeBriefHandler,
  submitContactBriefHandler,
  submitConciergeQuoteHandler,
  updateBriefHandler,
} from "./briefs.js";
import { conciergechatHandler, conciergeModelApiKey } from "./concierge.js";
import { processEmailDispatch, processPublicBrief } from "./email.js";
import { asHttpsError } from "./errors.js";
import {
  createOrderFromBriefHandler,
  getMyOrdersHandler,
  listOrdersHandler,
  updateOrderHandler,
} from "./orders.js";
import {
  claimManagerAccessHandler,
  getStaffContextHandler,
  listStaffProfilesHandler,
  upsertStaffProfileHandler,
} from "./staff.js";

initializeApp();

setGlobalOptions({
  region: "us-central1",
  maxInstances: 20,
  timeoutSeconds: 60,
  memory: "256MiB",
});

type CallableHandler = (request: CallableRequest<unknown>) => unknown | Promise<unknown>;

function callable(handler: CallableHandler, options: CallableOptions = {}) {
  return onCall({ enforceAppCheck: false, ...options }, async request => {
    try {
      return await handler(request);
    } catch (error) {
      throw asHttpsError(error);
    }
  });
}

export const createBrief = callable(createBriefHandler);
export const submitContactBrief = callable(submitContactBriefHandler);
export const submitConciergeBrief = callable(submitConciergeBriefHandler);
export const getMyBriefs = callable(getMyBriefsHandler);
export const listBriefs = callable(listBriefsHandler);
export const updateBrief = callable(updateBriefHandler);
export const submitConciergeQuote = callable(submitConciergeQuoteHandler);

export const createOrderFromBrief = callable(createOrderFromBriefHandler);
export const getMyOrders = callable(getMyOrdersHandler);
export const listOrders = callable(listOrdersHandler);
export const updateOrder = callable(updateOrderHandler);

export const claimManagerAccess = callable(claimManagerAccessHandler);
export const getStaffContext = callable(getStaffContextHandler);
export const listStaffProfiles = callable(listStaffProfilesHandler);
export const upsertStaffProfile = callable(upsertStaffProfileHandler);

export const aiconcierge = callable(conciergechatHandler, {
  secrets: [conciergeModelApiKey],
  timeoutSeconds: 120,
  memory: "512MiB",
});

export const api = onRequest(async (request, response) => {
  const { default: app } = await import("../../server/app.js");
  return app(request, response);
});

export { processEmailDispatch };
export { processPublicBrief };
