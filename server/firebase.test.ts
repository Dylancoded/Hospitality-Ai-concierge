import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { describe, expect, it } from "vitest";

describe("Firebase service account", () => {
  it("initializes Firestore and can list collections", async () => {
    const rawCredentials = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    expect(rawCredentials).toBeTruthy();

    const credentials = JSON.parse(rawCredentials ?? "{}") as Record<string, string>;
    expect(credentials.project_id).toBeTruthy();
    expect(credentials.client_email).toBeTruthy();
    expect(credentials.private_key).toBeTruthy();

    const app =
      getApps().find(existingApp => existingApp.name === "btd-firebase-verification") ??
      initializeApp({ credential: cert(credentials) }, "btd-firebase-verification");

    const collections = await getFirestore(app).listCollections();
    expect(Array.isArray(collections)).toBe(true);
  }, 20_000);
});
