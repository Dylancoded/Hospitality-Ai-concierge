import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const layoutSource = readFileSync(new URL("./SiteLayout.tsx", import.meta.url), "utf8");

describe("site navigation", () => {
  it("removes Contact from the primary navigation while keeping the contact CTA", () => {
    expect(layoutSource).not.toContain('{ label: "Contact", href: "/contact" }');
    expect(layoutSource).toContain('<Link href="/contact" className="header-cta">Plan with BTD');
    expect(layoutSource).toContain('<Link href="/contact" className="button button-magenta"');
    expect(layoutSource).toContain('<Link href="/contact" className="header-call-cta"><PhoneCall size={16} />Contact Us</Link>');
    expect(layoutSource).toContain('<Link href="/contact" className="mobile-call-cta" onClick={() => setOpen(false)}><PhoneCall size={17} />Contact Us</Link>');
  });

  it("provides Login / Register for signed-out visitors and My account for signed-in visitors", () => {
    expect(layoutSource).toContain('const authLabel = isAuthenticated ? "My account" : "Login / Register";');
    expect(layoutSource).toContain('className="header-auth-cta"');
    expect(layoutSource).toContain('className="mobile-auth-cta"');
    expect(layoutSource).toContain("startLogin()");
    expect(layoutSource).toContain('href="/account"');
  });
});
