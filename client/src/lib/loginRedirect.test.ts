import { describe, expect, it } from "vitest";
import { getPostLoginPath } from "./loginRedirect";

describe("post-login redirect", () => {
  it("returns dashboard sign-ins to the requested dashboard", () => {
    expect(getPostLoginPath("?returnTo=%2Fadmin")).toBe("/admin");
    expect(getPostLoginPath("?returnTo=%2Fconcierge-dashboard")).toBe("/concierge-dashboard");
  });

  it("rejects external and arbitrary post-login redirects", () => {
    expect(getPostLoginPath("?returnTo=https%3A%2F%2Fexample.com")).toBe("/account");
    expect(getPostLoginPath("?returnTo=%2Fadmin%2Fother")).toBe("/account");
  });
});
