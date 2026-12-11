import { describe, expect, it } from "vitest";
import { briefAlertContent, departmentRecipient, publicBriefToConciergeRequest } from "../src/email.js";

describe("BTD Functions email routing", () => {
  it("uses the approved departmental recipients and copies the info inbox on briefs", () => {
    expect(departmentRecipient("tours")).toBe("tours@btdhospitality.co.ke, info@btdhospitality.co.ke");
    expect(departmentRecipient("events")).toBe("events@btdhospitality.co.ke, info@btdhospitality.co.ke");
    expect(departmentRecipient("catering")).toBe("caterers@btdhospitality.co.ke, info@btdhospitality.co.ke");
    expect(departmentRecipient("consulting")).toBe("cons@btdhospitality.co.ke, info@btdhospitality.co.ke");
    expect(departmentRecipient("reservations")).toBe("info@btdhospitality.co.ke");
  });

  it("maps public Firestore briefs into dashboard requests", () => {
    const result = publicBriefToConciergeRequest("brief-123", {
      userId: null,
      liveBrief: { customerName: "A Customer", email: "guest@example.com", phone: "+254700000000" },
      intake: { serviceType: "travel", destination: "Naivasha" },
      conversation: [{ role: "user", content: "Plan a weekend trip" }],
      additionalComments: "Vegetarian meals",
      submittedAt: { toMillis: () => 1234 },
    });

    expect(result).toMatchObject({
      id: "brief-123",
      ownerOpenId: "",
      status: "new",
      customer: { name: "A Customer", email: "guest@example.com", phone: "+254700000000" },
      intake: { serviceType: "travel", destination: "Naivasha" },
      conversation: [{ role: "user", content: "Plan a weekend trip" }],
      additionalComments: "Vegetarian meals",
      submittedAt: 1234,
      updatedAt: 1234,
    });
  });

  it("includes new-brief details and escapes HTML content", () => {
    const result = briefAlertContent({
      customerName: "A <Customer>",
      customerEmail: "guest@example.com",
      customerPhone: "+254700000000",
      serviceType: "travel",
      destination: "Nairobi",
      travelDates: "2026-11-01",
      budget: "KES 50,000",
      specialRequirements: "No <nuts> & dairy",
    });

    expect(result.text).toContain("Customer Name: A <Customer>");
    expect(result.text).toContain("Customer Email: guest@example.com");
    expect(result.text).toContain("Customer Phone: +254700000000");
    expect(result.text).toContain("Service Type: travel");
    expect(result.text).toContain("Travel / Event Dates: 2026-11-01");
    expect(result.text).toContain("Brief Details: No <nuts> & dairy");
    expect(result.html).toContain("A &lt;Customer&gt;");
    expect(result.html).toContain("No &lt;nuts&gt; &amp; dairy");
  });
});
