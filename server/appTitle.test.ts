import { describe, expect, it } from "vitest";

describe("BTD hosted application title", () => {
  it("uses the approved BTD Hospitality Experiences brand name", () => {
    expect(process.env.VITE_APP_TITLE).toBe("BTD Hospitality Experiences");
  });
});
