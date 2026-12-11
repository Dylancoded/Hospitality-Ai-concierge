import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CustomerConversationHistory } from "./Account";

const request = {
  submittedAt: Date.UTC(2026, 7, 28, 10, 0),
  updatedAt: Date.UTC(2026, 7, 28, 10, 4),
  intake: {
    serviceType: "travel" as const,
    destination: "Naivasha",
    travelDates: "10–12 October",
    groupDetails: "4 adults",
    budget: "KES 80,000",
    accommodation: "Lodge",
    activities: "Boat ride",
    transport: "Road transfer",
    venueRequirements: "",
    specialRequirements: "",
    readyForQuote: true,
  },
  conversation: [
    { role: "user" as const, content: "We want a quiet weekend near the lake." },
    { role: "assistant" as const, content: "I can help shape the stay, activities, and transport." },
  ],
};

describe("customer conversation history", () => {
  it("renders an expandable, dated transcript with safe role labels", () => {
    const markup = renderToStaticMarkup(<CustomerConversationHistory request={request} />);

    expect(markup).toContain("View conversation history");
    expect(markup).toContain("2 messages");
    expect(markup).toContain("Naivasha brief");
    expect(markup).toContain("You");
    expect(markup).toContain("BTD Concierge");
    expect(markup).toContain("We want a quiet weekend near the lake.");
    expect(markup).toContain("I can help shape the stay, activities, and transport.");
  });

  it("does not render a history panel when there are no conversation messages", () => {
    const markup = renderToStaticMarkup(<CustomerConversationHistory request={{ ...request, conversation: [] }} />);

    expect(markup).toBe("");
  });
});
