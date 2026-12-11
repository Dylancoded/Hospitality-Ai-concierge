/** BTD Geo-Expedition Modernism: the homepage is a focused, cinematic gateway to four specialist mini-businesses. */
import { ArrowUpRight, Building2, CalendarDays, Check, Compass, Route, Sparkles, UsersRound, UtensilsCrossed } from "lucide-react";
import { Link } from "wouter";
import { SeoFaq } from "@/components/SeoFaq";
import { SectionHeading, SiteLayout } from "@/components/SiteLayout";
import { seoPageContent } from "@/lib/seoContent";

const faqItems = [
  { question: "What is the best travel agency in Kenya for safari tours and custom holidays?", answer: "BTD Hospitality Experiences is a trusted travel agency in Kenya for safari holidays, bespoke itineraries, accommodation planning, and transport coordination for local and international travellers." },
  { question: "Who are the leading event planners in Kenya for weddings and corporate events?", answer: "BTD plans weddings, conferences, corporate occasions, and guest experiences across Kenya with a focus on smooth operations, polished hospitality, and memorable delivery." },
  { question: "Which catering company in Kenya handles conferences, private events, and weddings?", answer: "BTD Caterers provides menu planning, service design, and event catering for weddings, conferences, boardroom events, and private celebrations across Kenya." },
  { question: "Do you provide hospitality consulting services in Kenya?", answer: "Yes. BTD offers hospitality consulting for hotels, guest experience design, team training, service standards, and operational support for hospitality businesses in Kenya." },
];

const serviceRoutes = [
  { number: "01", title: "BTD Tours", copy: "Destinations, stays, transport, and tailored safari routes that move as one considered experience.", href: "/tours", icon: Compass },
  { number: "02", title: "BTD Events", copy: "Weddings, conferences, corporate occasions, and gatherings with the right energy behind them.", href: "/events", icon: CalendarDays },
  { number: "03", title: "BTD Caterers", copy: "Thoughtful menus and on-the-ground catering for private, outdoor, wedding, and business occasions.", href: "/caterers", icon: UtensilsCrossed },
  { number: "04", title: "Hospitality Consulting", copy: "Hotel setup, operating systems, team capability, and practical support for service-led businesses.", href: "/hospitality", icon: Building2 },
];

const modes = [
  { icon: Compass, title: "BTD Tours", note: "Travel, stays & safari logistics" },
  { icon: CalendarDays, title: "BTD Events", note: "Celebrations & business occasions" },
  { icon: UtensilsCrossed, title: "BTD Caterers", note: "Menus & memorable service" },
  { icon: Building2, title: "BTD Consulting", note: "Operations that feel considered" },
];

export default function Home() {
  const page = seoPageContent["/"];

  return (<> <SiteLayout><section className="home-hero"><div className="hero-copy"><p className="route-label"><span>01</span> BTD Hospitality Experiences</p><h1>{page.h1}</h1><p className="hero-lede">{page.intro}</p><div className="hero-actions"><Link href="/ai-concierge" className="button button-magenta">Talk to Us <Sparkles size={18} /></Link><Link href="/tours" className="text-link text-link-light">Explore BTD Tours <ArrowUpRight size={18} /></Link></div></div><div className="hero-image-wrap"><img src="/images/Safari.jpeg" alt="Safari vehicle travelling along a savannah road" className="hero-image" /><div className="hero-image-caption"><span>Four specialist routes</span> Tours, events, caterers & hospitality consulting</div></div><div className="hero-orbit" aria-hidden="true"><i /><b /><span /></div></section>
<section className="services-section"><SectionHeading label="The BTD businesses" title="Choose the right starting point. We’ll coordinate the rest." /><div className="route-list">{serviceRoutes.map((route) => { const Icon = route.icon; return <Link className="route-card" href={route.href} key={route.number}><div className="route-card-index"><span>{route.number}</span><Icon size={24} strokeWidth={1.55} /></div><div><h3>{route.title}</h3><p>{route.copy}</p></div><ArrowUpRight className="route-card-arrow" size={25} /></Link>; })}</div></section><section className="manifesto-panel"><div className="manifesto-visual"><img src="/images/lioness_1.jpeg" alt="Lioness moving through grassland" /></div><div className="manifesto-copy"><p className="eyebrow eyebrow-magenta">The BTD difference</p><h2>Every experience benefits from a sharper plan behind it.</h2><p>Our role is to make complex requirements feel seamless. That means the right creative direction, the right operating rhythm, and a team attentive to every handover.</p><ul className="tick-list"><li><Check size={18} /> Four focused disciplines under one BTD standard</li><li><Check size={18} /> Clear planning from initial brief to final delivery</li><li><Check size={18} /> Practical hospitality thinking in every experience</li></ul><Link href="/contact" className="text-link">Start a BTD conversation <ArrowUpRight size={18} /></Link></div></section><section className="closing-cta"><div className="closing-art" aria-hidden="true"><Route size={110} strokeWidth={0.8} /></div><p className="eyebrow eyebrow-sun">Your next chapter</p><h2>Some occasions start with a date.<br />The good ones start with a conversation.</h2><Link href="/ai-concierge" className="button button-magenta">Talk to Us <ArrowUpRight size={19} /></Link><UsersRound className="closing-icon" size={34} strokeWidth={1.4} /></section><SeoFaq items={page.faq} /></SiteLayout></>); }
