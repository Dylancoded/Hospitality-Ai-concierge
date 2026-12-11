import { describe, expect, it } from "vitest";
import { BTD_WHATSAPP_DISPLAY, BTD_WHATSAPP_NUMBER, BTD_WHATSAPP_URL } from "../client/src/lib/whatsapp";

describe("BTD WhatsApp contact service", () => {
  it("uses the approved Kenyan number and branded pre-filled enquiry", () => {
    expect(BTD_WHATSAPP_DISPLAY).toBe("+254 717 968 515");
    expect(BTD_WHATSAPP_NUMBER).toBe("254717968515");
    const url = new URL(BTD_WHATSAPP_URL);
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/254717968515");
    expect(url.searchParams.get("text")).toContain("BTD Hospitality Experiences");
  });
});
