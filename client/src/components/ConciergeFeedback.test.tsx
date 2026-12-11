import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  CONCIERGE_SUCCESS_HEADLINE,
  CONCIERGE_SUCCESS_LABEL,
  CONCIERGE_TYPING_LABEL,
  ConciergeSuccess,
  ConciergeTypingIndicator,
} from "./ConciergeFeedback";

describe("concierge feedback states", () => {
  it("renders an accessible animated typing state with clear progress copy", () => {
    const markup = renderToStaticMarkup(<ConciergeTypingIndicator />);

    expect(markup).toContain('aria-live="polite"');
    expect(markup).toContain('role="status"');
    expect(markup).toContain(CONCIERGE_TYPING_LABEL);
    expect(markup).toContain("ai-typing-dots");
  });

  it("keeps the success confirmation explicit and customer-oriented", () => {
    expect(CONCIERGE_SUCCESS_LABEL).toBe("Request received");
    expect(CONCIERGE_SUCCESS_HEADLINE).toContain("safely with the BTD team");
  });

  it("keeps BTD request tracking available", () => {
    const markup = renderToStaticMarkup(<ConciergeSuccess reference="btd-123456" />);

    expect(markup).toContain('href="/account"');
    expect(markup).not.toContain("Continue with Lightspace");
    expect(markup).not.toContain("Lightspace opens separately");
  });
});
