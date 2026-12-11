import { beforeEach, describe, expect, it, vi } from "vitest";

const signOutMock = vi.hoisted(() => vi.fn());

vi.mock("firebase/app", () => ({
  getApps: () => [{}],
  getApp: () => ({ name: "test-app" }),
  initializeApp: () => ({ name: "test-app" }),
}));

vi.mock("firebase/auth", () => ({
  getAuth: () => ({ name: "test-auth" }),
  signOut: signOutMock,
}));

import { getCurrentIdToken, setCurrentIdToken, signOutFirebase } from "./firebaseAuth";

describe("Firebase client session", () => {
  beforeEach(() => {
    signOutMock.mockReset();
    signOutMock.mockResolvedValue(undefined);
    setCurrentIdToken(null);
  });

  it("signs out of Firebase and clears the cached ID token", async () => {
    setCurrentIdToken("firebase-id-token");

    await signOutFirebase();

    expect(signOutMock).toHaveBeenCalledTimes(1);
    expect(getCurrentIdToken()).toBeNull();
  });
});
