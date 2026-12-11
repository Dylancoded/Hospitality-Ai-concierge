import { describe, expect, it } from "vitest";
import { parseConciergeBriefReply } from "./conciergeGuest";

describe("Lightspace concierge brief parsing", () => {
  it("extracts structured details and removes the metadata from the chat reply", () => {
    const result = parseConciergeBriefReply('I can help plan that trip.\n<btd_brief>{"destination":"Naivasha","dates":"10-12 October","pax":"4 adults","budget":"KES 80,000","transportation":"Road transfer","activities":"Boat ride"}</btd_brief>');

    expect(result).toEqual({
      response: "I can help plan that trip.",
      attributes: {
        destination: "Naivasha",
        travelDates: "10-12 October",
        groupDetails: "4 adults",
        budget: "KES 80,000",
        transport: "Road transfer",
        activities: "Boat ride",
      },
    });
  });

  it("ignores malformed metadata without losing the conversational reply", () => {
    expect(parseConciergeBriefReply("I can help. <btd_brief>{invalid}</btd_brief>")).toEqual({
      response: "I can help.",
      attributes: {},
    });
  });
});
