import { describe, expect, it } from "vitest";

describe("Firebase Web App configuration", () => {
  it("reaches the Firebase Auth endpoint with the configured project key", async () => {
    const apiKey = process.env.VITE_FIREBASE_API_KEY;
    const projectId = process.env.VITE_FIREBASE_PROJECT_ID;

    expect(apiKey).toBeTruthy();
    expect(projectId).toBe("btd-experts");

    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: "not-an-email",
          password: "not-a-valid-test-password",
          returnSecureToken: false,
        }),
      },
    );

    expect(response.status).toBe(400);
    const payload = (await response.json()) as { error?: { message?: string } };
    expect(payload.error?.message).not.toBe("API_KEY_INVALID");
    expect(payload.error?.message).not.toBe("OPERATION_NOT_ALLOWED");
  }, 20_000);
});

// This test intentionally sends invalid input and creates no Firebase user.
export {};

