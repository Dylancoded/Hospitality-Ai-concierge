/** BTD Geo-Expedition Modernism: Caterers feels warm, refined, and sensory—hospitality expressed through deliberate flavour and service. */
import { ArrowUpRight, BriefcaseBusiness, CakeSlice, ChefHat, Coffee, Heart, PartyPopper, Trees, UtensilsCrossed } from "lucide-react";
import { Link } from "wouter";
import { SeoFaq } from "@/components/SeoFaq";
import { PageIntro, SectionHeading, SiteLayout } from "@/components/SiteLayout";
import { seoPageContent } from "@/lib/seoContent";

const faqItems = [
  { question: "What is the best catering company in Kenya for weddings and events?", answer: "BTD Caterers creates custom menus and service plans for weddings, private events, conferences, and corporate hospitality across Kenya." },
  { question: "Do you provide corporate catering in Kenya?", answer: "Yes. We deliver boardroom hospitality, conference catering, lunch service, and event dining concepts designed for smooth business operations." },
  { question: "Can you cater private events and outdoor functions?", answer: "Yes. BTD caters private celebrations, destination events, and outdoor experiences with practical service and thoughtful food presentation." },
  { question: "Do you offer conference catering and delegate hospitality services?", answer: "Yes. We design catering plans that suit delegate flow, timing, and the needs of busy event programmes." },
];

const cateringServices = [
  { title: "Menus", copy: "Thoughtful food concepts with the right balance of flavour, presentation, and practicality.", icon: UtensilsCrossed },
  { title: "Wedding catering", copy: "Food and service that makes the celebration feel generous, personal, and beautifully timed.", icon: Heart },
  { title: "Corporate catering", copy: "Well-paced hospitality for launches, boardrooms, retreats, and business occasions.", icon: BriefcaseBusiness },
  { title: "Conferences", copy: "Reliable delegate catering that respects the programme and keeps people well looked after.", icon: Coffee },
  { title: "Private events", copy: "A tailored menu and service rhythm for dinners, celebrations, and milestones at home or away.", icon: PartyPopper },
  { title: "Outdoor catering", copy: "Confident food service for open-air events, safari settings, and memorable locations.", icon: Trees },
];

export default function Caterers() {
  const page = seoPageContent["/caterers"];

  return (<> <SiteLayout><PageIntro index="03" eyebrow="BTD Caterers" title={page.h1} copy={page.intro} image="/images/Safari.jpeg" motif="catering" /><section className="services-section business-services"><SectionHeading label="BTD Caterers" title="A service for every kind of table." copy="Come to BTD with an established menu or a blank page. We’ll shape the food and service around the occasion." /><div className="subservice-grid">{cateringServices.map((service, index) => { const Icon = service.icon; return <article key={service.title}><div><span>{String(index + 1).padStart(2, "0")}</span><Icon size={25} strokeWidth={1.45} /></div><h3>{service.title}</h3><p>{service.copy}</p></article>; })}</div></section>
<section className="hospitality-story catering-story"><div className="hospitality-story-copy"><SectionHeading label="The BTD catering approach" title="Every plate should know what the occasion needs." copy="From a relaxed outdoor lunch to a formal corporate dinner, BTD coordinates the menu, service rhythm, and practical details so food becomes one of the event’s strongest memories." /><Link href="/contact" className="text-link">Discuss your catering brief <ArrowUpRight size={18} /></Link></div><div className="hospitality-story-img"><img src="/images/Safari.jpeg" alt="Refined outdoor table setting prepared for a catered occasion" /></div></section><section className="content-shell experience-callout"><ChefHat size={40} strokeWidth={1.2} /><div><p className="eyebrow">The next course</p><h2>Tell us who is coming. We’ll help you feed the moment.</h2></div><Link href="/contact" className="button button-ink">Request a catering quote <ArrowUpRight size={18} /></Link></section><SeoFaq items={page.faq} /></SiteLayout></>); }
