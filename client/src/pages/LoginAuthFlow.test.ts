import { describe, expect, it, vi } from "vitest";
import { submitLogin, type LoginAuthApi } from "./Login";

function createApi() {
  return {
    reset: vi.fn().mockResolvedValue(undefined),
    register: vi.fn().mockResolvedValue({ user: { uid: "firebase-user" } }),
    updateProfile: vi.fn().mockResolvedValue(undefined),
    signIn: vi.fn().mockResolvedValue(undefined),
  } satisfies LoginAuthApi;
}

const values = { name: "Amina Njeri", email: " amina@example.com ", password: "secret123", confirmPassword: "secret123" };

describe("Firebase Login flow", () => {
  it("registers with a trimmed email and stores the display name", async () => {
    const api = createApi();
    await submitLogin("register", values, api);
    expect(api.register).toHaveBeenCalledWith("amina@example.com", "secret123");
    expect(api.updateProfile).toHaveBeenCalledWith({ uid: "firebase-user" }, { displayName: "Amina Njeri" });
  });

  it("signs in returning customers", async () => {
    const api = createApi();
    await submitLogin("login", values, api);
    expect(api.signIn).toHaveBeenCalledWith("amina@example.com", "secret123");
  });

  it("sends password reset requests without attempting sign-in", async () => {
    const api = createApi();
    await submitLogin("reset", values, api);
    expect(api.reset).toHaveBeenCalledWith("amina@example.com");
    expect(api.signIn).not.toHaveBeenCalled();
  });

  it("rejects mismatched registration passwords before calling Firebase", async () => {
    const api = createApi();
    await expect(submitLogin("register", { ...values, confirmPassword: "different" }, api)).rejects.toThrow("Passwords do not match.");
    expect(api.register).not.toHaveBeenCalled();
  });
});
