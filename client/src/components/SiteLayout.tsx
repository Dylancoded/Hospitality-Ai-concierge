/** BTD Geo-Expedition Modernism: navigation is a precise wayfinding tool; mineral black, BTD magenta, and directional geometry keep every route decisive. */
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { BTD_CONTACT_DISPLAY, BTD_PHONE_URL, BTD_WHATSAPP_URL } from "@/lib/whatsapp";
import { seoPageContent, websiteSchemaJson } from "@/lib/seoContent";
import { ArrowUpRight, LogIn, Menu, MessageCircleMore, PhoneCall, Sparkles, UserRound, X } from "lucide-react";
import { Link, useLocation } from "wouter";
import { ReactNode, useEffect, useState } from "react";

function setMetaContent(selector: string, content: string, attribute: "name" | "property" = "name") {
  let tag = document.head.querySelector(`${attribute === "name" ? "meta[name=\"" : "meta[property=\""}${selector}\"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, selector);
    document.head.appendChild(tag);
  }
  tag.content = content;
}

function setCanonicalUrl(url: string) {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  link.href = url;
}

const BTD_LOGO = "/btdlogo.svg";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Tours", href: "/tours" },
  { label: "Events", href: "/events" },
  { label: "Caterers", href: "/caterers" },
  { label: "Consulting", href: "/hospitality" },
  { label: "About", href: "/about" },
];

function Brand() {
  return <Link href="/" className="brand" aria-label="BTD Hospitality Experiences home"><img className="brand-symbol" src={BTD_LOGO} alt="" /><span className="brand-copy"><strong>BTD</strong><em>Hospitality Experiences</em></span></Link>;
}

function getInitials(value?: string | null) {
  const words = value?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (words.length > 1) return `${words[0]?.[0] ?? ""}${words[1]?.[0] ?? ""}`.toUpperCase();
  return words[0]?.slice(0, 2).toUpperCase() || "BT";
}

export function SiteHeader() {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const authLabel = isAuthenticated ? "My account" : "Login / Register";
  const accountName = user?.name || user?.email || "BTD customer";
  const accountInitials = getInitials(accountName);
  const authAction = isAuthenticated ? <Link href="/account" className="header-auth-cta" aria-label={`Open My account for ${accountName}`}><span className="profile-avatar" aria-hidden="true">{accountInitials}</span><span>{authLabel}</span></Link> : <button type="button" className="header-auth-cta" onClick={() => startLogin()}><LogIn size={15} />{authLabel}</button>;
  return <header className="site-header"><div className="header-inner"><Brand /><nav className="desktop-nav" aria-label="Primary navigation">{navItems.map((item) => <Link key={item.href} href={item.href} className={location === item.href ? "nav-link is-active" : "nav-link"}>{item.label}</Link>)}</nav><div className="header-actions">{authAction}<Link href="/contact" className="header-cta">Plan with BTD <ArrowUpRight size={16} strokeWidth={2.2} /></Link><Link href="/contact" className="header-call-cta"><PhoneCall size={16} />Contact Us</Link></div><button className="mobile-menu-toggle" type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={23} /> : <Menu size={24} />}</button></div>{open && <div className="mobile-nav" aria-label="Mobile navigation">{navItems.map((item, index) => <Link key={item.href} href={item.href} className="mobile-nav-link" onClick={() => setOpen(false)}><span>{String(index + 1).padStart(2, "0")}</span>{item.label}<ArrowUpRight size={20} /></Link>)}<div className="mobile-nav-actions">{isAuthenticated ? <Link href="/account" className="mobile-auth-cta" aria-label={`Open My account for ${accountName}`} onClick={() => setOpen(false)}><span className="profile-avatar" aria-hidden="true">{accountInitials}</span><span>{authLabel}</span></Link> : <button type="button" className="mobile-auth-cta" onClick={() => { setOpen(false); startLogin(); }}><LogIn size={16} />{authLabel}</button>}<a href={BTD_WHATSAPP_URL} className="mobile-whatsapp-cta" target="_blank" rel="noreferrer" onClick={() => setOpen(false)}><PhoneCall size={17} /> WhatsApp BTD</a><Link href="/contact" className="mobile-call-cta" onClick={() => setOpen(false)}><PhoneCall size={17} />Contact Us</Link><Link href="/contact" className="button button-magenta" onClick={() => setOpen(false)}>Plan with BTD <ArrowUpRight size={18} /></Link></div></div>}</header>;
}

export function PageIntro({ index, eyebrow, title, copy, image, motif = "journey", theme = "dark" }: { index: string; eyebrow: string; title: string; copy: string; image: string; motif?: "journey" | "rally" | "hospitality" | "plan" | "catering"; theme?: "dark" | "light"; }) {
  return <section className={`page-intro page-intro-${theme} page-intro-${motif}`}><div className="page-intro-copy"><p className="route-label"><span>{index}</span>{eyebrow}</p><h1>{title}</h1><p className="lede">{copy}</p></div><div className="page-intro-media"><img src={image} alt="" /><div className={`media-route-motif media-route-motif-${motif}`} /></div></section>;
}

export function SectionHeading({ label, title, copy }: { label: string; title: string; copy?: string; }) {
  return <div className="section-heading"><p className="eyebrow">{label}</p><h2>{title}</h2>{copy && <p>{copy}</p>}</div>;
}

export function SiteFooter() {
  const [location] = useLocation();
  const footerRoutes: Record<string, { label: string; title: string; action: string }> = {
    "/tours": { label: "The next point on the route", title: "A considered journey starts with one clear brief.", action: "Plan your journey" },
    "/events": { label: "Make the date matter", title: "The occasion starts to move when the plan has a home.", action: "Request an event quote" },
    "/caterers": { label: "The next course", title: "Good food begins with a table, a feeling, and a little direction.", action: "Request a catering quote" },
    "/hospitality": { label: "A stronger operating position", title: "The standard gets stronger when the system is ready to hold it.", action: "Start a consultation" },
    "/ai-concierge": { label: "A better first brief", title: "Bring the first thought. The BTD concierge will help map the details.", action: "Talk to Us" },
    "/contact": { label: "Your route with BTD", title: "Bring the outline. We’ll help place the next marker.", action: "Send an enquiry" },
  };
  const context = footerRoutes[location] ?? { label: "The BTD standard", title: "Exceptional service. Outstanding quality.", action: "Start a conversation" };
  const actionHref = location === "/ai-concierge" ? "/ai-concierge" : "/contact";
  return <footer className="site-footer"><div className="footer-top"><div><p className="eyebrow eyebrow-sun">{context.label}</p><h2>{context.title}</h2></div><Link href={actionHref} className="button button-light">{context.action} <ArrowUpRight size={18} /></Link></div><div className="footer-route" aria-hidden="true"><span /><i /><b /></div><div className="footer-bottom"><div className="footer-brand-wrap"><img src={BTD_LOGO} alt="" /><div><strong>BTD</strong><span>Hospitality Experiences</span></div></div><div className="footer-links"><Link href="/tours">Tours</Link><Link href="/events">Events</Link><Link href="/account">Account</Link><Link href="/caterers">Caterers</Link><Link href="/hospitality">Hospitality consulting</Link><Link href="/about">About BTD</Link><Link href="/contact">Contact</Link><a href={BTD_WHATSAPP_URL} target="_blank" rel="noreferrer">WhatsApp BTD</a><a href={BTD_PHONE_URL}>{BTD_CONTACT_DISPLAY}</a></div><p className="footer-note">BTD Hospitality Experiences<br />Built around the details that matter.<br /><a className="footer-attribution" href="https://github.com/Dylancoded" target="_blank" rel="noreferrer">Built by Dylancoded</a></p></div></footer>;
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  useEffect(() => {
    const seo = seoPageContent[location] ?? seoPageContent["/"];
    document.title = seo.title;
    setMetaContent("description", seo.description);
    setMetaContent("keywords", seo.keywords);
    setMetaContent("og:title", seo.title, "property");
    setMetaContent("og:description", seo.description, "property");
    setMetaContent("og:url", seo.canonical, "property");
    setMetaContent("og:image", "https://btdhospitality.co.ke/images/Safari.jpeg", "property");
    setCanonicalUrl(seo.canonical);
  }, [location]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchemaJson) }} />
      <div className="site-shell">
        <SiteHeader />
        <main>{children}</main>
        <div className="floating-contact-stack">
          <a href={BTD_WHATSAPP_URL} className="floating-whatsapp" target="_blank" rel="noreferrer" aria-label="Chat with BTD Hospitality Experiences on WhatsApp"><span><PhoneCall size={18} /></span><b>WhatsApp BTD</b></a>
          <Link href="/ai-concierge" className="floating-concierge"><span><MessageCircleMore size={19} /><Sparkles size={12} /></span><b>Talk to Us</b></Link>
        </div>
        <SiteFooter />
      </div>
    </>
  );
}
