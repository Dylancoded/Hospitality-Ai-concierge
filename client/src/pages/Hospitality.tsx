/** BTD Geo-Expedition Modernism: consulting is calm, tactile, and operationally confident, turning standards into repeatable action. */
import { ArrowUpRight, BarChart3, ClipboardCheck, Compass, Layers3, MonitorCog, Presentation, ReceiptText, ShieldCheck, UsersRound } from "lucide-react";
import { Link } from "wouter";
import { SeoFaq } from "@/components/SeoFaq";
import { PageIntro, SectionHeading, SiteLayout } from "@/components/SiteLayout";
import { seoPageContent } from "@/lib/seoContent";

const faqItems = [
  { question: "What does a hospitality consultant in Kenya do?", answer: "A hospitality consultant helps improve service standards, guest experience, operations, team performance, and business systems for hotels and hospitality businesses." },
  { question: "Do you provide hotel operations support in Kenya?", answer: "Yes. BTD helps hospitality businesses strengthen service flows, workflows, management routines, and guest-facing standards." },
  { question: "Can you help improve guest experience and team training?", answer: "Absolutely. We support service language, SOPs, staff training, and practical operating systems that elevate the guest experience." },
  { question: "Do you work with hospitality businesses beyond hotels?", answer: "Yes. We support hospitality-led businesses, experience venues, and service operations needing stronger systems and clearer standards." },
];

const consultingSteps = [
  { num: "01", title: "Hotel setup", copy: "Clarify the guest journey, service feel, teams, and practical operating model before the details multiply.", icon: Layers3 },
  { num: "02", title: "Operations", copy: "Build a dependable rhythm for daily service, guest touchpoints, and the people delivering them.", icon: ClipboardCheck },
  { num: "03", title: "Technology & PMS", copy: "Support the systems and operational visibility that help service teams make good decisions quickly.", icon: MonitorCog },
  { num: "04", title: "Training", copy: "Build team confidence around standards, language, and the small moves guests remember.", icon: UsersRound },
];
const deeperSupport = [
  { title: "SOPs", copy: "Practical standards that turn the intended guest experience into an everyday way of working.", icon: ReceiptText },
  { title: "Sales & marketing", copy: "Service and commercial touchpoints aligned around a clear, credible guest promise.", icon: Presentation },
  { title: "Revenue & audits", copy: "Sharper insight into performance, opportunities, and the gaps that deserve attention.", icon: BarChart3 },
  { title: "Management support", copy: "Hands-on guidance for owners and leaders moving from ambition to operational confidence.", icon: ShieldCheck },
];

export default function Hospitality() {
  const page = seoPageContent["/hospitality"];

  return (<> <SiteLayout><PageIntro index="04" eyebrow="Hospitality consulting" title={page.h1} copy={page.intro} image="/images/lioness_2.jpeg" motif="hospitality" /><section className="content-shell hospitality-opening"><p className="eyebrow eyebrow-magenta">Set up • operate • optimise</p><div><h2>Practical hospitality expertise for a memorable standard of service.</h2><p className="lede">A strong guest experience needs more than a good concept. It needs a service language, operating systems, a confident team, and a commercial view that makes high standards sustainable for hotels, hospitality venues, and service-led businesses in Kenya.</p></div></section><section className="consulting-grid">{consultingSteps.map((step) => { const Icon = step.icon; return <article key={step.num}><div><span>{step.num}</span><Icon size={28} strokeWidth={1.45} /></div><h3>{step.title}</h3><p>{step.copy}</p></article>; })}</section>
<section className="services-section business-services"><SectionHeading label="Bring BTD further in" title="The systems that keep good hospitality moving." copy="For projects that need more than an opening plan, BTD helps strengthen the commercial, operational, and management foundation." /><div className="subservice-grid">{deeperSupport.map((service, index) => { const Icon = service.icon; return <article key={service.title}><div><span>{String(index + 5).padStart(2, "0")}</span><Icon size={25} strokeWidth={1.45} /></div><h3>{service.title}</h3><p>{service.copy}</p></article>; })}</div></section><section className="hospitality-story"><div className="hospitality-story-copy"><SectionHeading label="Service with a system" title="Make quality a habit—not a heroic effort." copy="BTD works alongside owners and teams to convert the intended guest feeling into repeatable standards and an on-the-ground way of working." /><Link href="/contact" className="text-link">Discuss a consulting project <ArrowUpRight size={18} /></Link></div><div className="hospitality-story-img"><img src="/images/lioness_2.jpeg" alt="Thoughtfully designed lodge lounge" /></div></section><section className="content-shell consulting-callout"><Compass size={40} strokeWidth={1.2} /><div><p className="eyebrow">A stronger operating position</p><h2>Bring BTD in while the plan still has room to become stronger.</h2></div><Link href="/contact" className="button button-ink">Start a consultation <ArrowUpRight size={18} /></Link></section><SeoFaq items={page.faq} /></SiteLayout></>); }
