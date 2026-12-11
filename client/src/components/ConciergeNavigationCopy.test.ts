import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const readClientFile = (relativePath: string) =>
  readFileSync(new URL(`../${relativePath}`, import.meta.url), "utf8");

describe("Concierge navigation and visitor copy", () => {
  it("removes direct navigation and footer Concierge links", () => {
    const source = readClientFile("components/SiteLayout.tsx");

    expect(source).not.toContain('{ label: "AI Concierge", href: "/ai-concierge" }');
    expect(source).not.toContain('<Link href="/ai-concierge">AI Concierge</Link>');
    expect(source).toContain('className="floating-concierge"');
    expect(source).toContain('<b>Talk to Us</b>');
  });

  it("keeps Concierge route access behind Talk to Us actions", () => {
    const pageSources = [
      readClientFile("pages/Home.tsx"),
      readClientFile("pages/Tours.tsx"),
      readClientFile("pages/Events.tsx"),
      readClientFile("pages/Account.tsx"),
    ];

    for (const source of pageSources) {
      expect(source).not.toMatch(/AI (?:Travel|Conference)? ?Concierge/);
    }

    expect(pageSources.join("\n")).toContain('className="button button-magenta">Talk to Us');
  });

  it("removes AI wording from the Concierge page and dashboard copy", () => {
    const concierge = readClientFile("pages/Concierge.tsx");
    const dashboard = readClientFile("pages/ConciergeDashboard.tsx");

    expect(concierge).not.toContain("<span>AI</span>");
    expect(concierge).not.toContain("AI helps BTD");
    expect(dashboard).not.toContain("AI-assisted brief");
    expect(dashboard).not.toContain("BTD AI");
  });
});
