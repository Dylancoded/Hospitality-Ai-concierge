import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const authMock = vi.hoisted(() => vi.fn());

vi.mock("@/_core/hooks/useAuth", () => ({ useAuth: authMock }));
vi.mock("@/const", () => ({ startLogin: vi.fn() }));
vi.mock("wouter", () => ({
  Link: ({ href, children, ...props }: { href: string; children: React.ReactNode; [key: string]: unknown }) => <a href={href} {...props}>{children}</a>,
  useLocation: () => ["/"] as const,
}));

import { SiteHeader } from "./SiteLayout";

describe("SiteHeader authentication CTA", () => {
  beforeEach(() => {
    authMock.mockReset();
  });

  it("renders Login / Register for signed-out visitors", () => {
    authMock.mockReturnValue({ isAuthenticated: false });

    const markup = renderToStaticMarkup(<SiteHeader />);

    expect(markup).toContain("Login / Register");
    expect(markup).toContain('class="header-auth-cta"');
    expect(markup).toContain('class="header-cta"');
  });

  it("renders My account and the account route for signed-in visitors", () => {
    authMock.mockReturnValue({ isAuthenticated: true, user: { name: "Amina Njeri" } });

    const markup = renderToStaticMarkup(<SiteHeader />);

    expect(markup).toContain("My account");
    expect(markup).not.toContain("Login / Register");
    expect(markup).toContain('href="/account"');
    expect(markup).toContain('class="profile-avatar"');
    expect(markup).toContain(">AN</span>");
  });
});
