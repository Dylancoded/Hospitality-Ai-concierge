import { ArrowUpRight, BriefcaseBusiness, CalendarDays, Heart, Megaphone, PartyPopper, Presentation, Sparkles, UsersRound } from "lucide-react";
import { Link } from "wouter";
import { SeoFaq } from "@/components/SeoFaq";
import { PageIntro, SectionHeading, SiteLayout } from "@/components/SiteLayout";
import { seoPageContent } from "@/lib/seoContent";

const faqItems = [
  { question: "Who are the best event planners in Kenya for weddings and conferences?", answer: "BTD Events plans weddings, conferences, business gatherings, and private celebrations across Kenya with a clear service rhythm and seamless guest experience." },
  { question: "Do you handle corporate events and conference planning in Kenya?", answer: "Yes. We coordinate conference logistics, delegate flow, venue planning, hospitality, and staff coordination for business events in Kenya." },
  { question: "Can you plan weddings and destination events in Kenya?", answer: "Absolutely. We support weddings, private events, and destination occasions with guest experience, logistics, and operational care at every phase." },
  { question: "Do you provide event management services in Nairobi and across Kenya?", answer: "Yes. BTD supports event management across Kenya, with attention to planning, supplier coordination, timing, and on-the-day delivery." },
];

const eventServices = [
  { title: "Weddings", copy: "A celebration shaped around the people at its centre, with every handover in place.", icon: Heart },
  { title: "Corporate", copy: "Business occasions that feel organised, purposeful, and true to your brand.", icon: BriefcaseBusiness },
  { title: "Conferences", copy: "Delegate journeys, hospitality, and practical details held to one clear standard.", icon: Presentation },
  { title: "Parties", copy: "The right atmosphere, produced with a close eye on the experience from arrival to close.", icon: PartyPopper },
  { title: "Team building", copy: "Shared experiences designed to connect people through movement, challenge, and enjoyment.", icon: UsersRound },
  { title: "Event management", copy: "A calm operational centre for timelines, suppliers, guest flow, and on-the-day decisions.", icon: Megaphone },
];

export default function Events() {
  const page = seoPageContent["/events"];

  return (<> <SiteLayout><PageIntro index="02" eyebrow="BTD Events" title={page.h1} copy={page.intro} image="/images/Safari.jpeg" motif="rally" /><section className="rally-band event-band"><div className="content-shell"><SectionHeading label="What we produce" title="The occasion is the headline. The experience is the whole story." copy="Pick a service or ask BTD Events to take the wider brief from first concept to final thank you." /><div className="subservice-grid on-dark">{eventServices.map((service, index) => { const Icon = service.icon; return <article key={service.title}><div><span>{String(index + 1).padStart(2, "0")}</span><Icon size={25} strokeWidth={1.45} /></div><h3>{service.title}</h3><p>{service.copy}</p></article>; })}</div></div></section>
<section className="content-shell event-sequence"><div className="event-sequence-title"><p className="eyebrow eyebrow-magenta">The BTD Events rhythm</p><h2>One clear run of show, from the idea to the final guest goodbye.</h2></div><div className="sequence-steps"><div><CalendarDays size={25} /><span>Before</span><h3>Frame the occasion</h3><p>Set the objectives, the feeling, the guest list, and the operating plan.</p></div><div><UsersRound size={25} /><span>During</span><h3>Host the experience</h3><p>Keep guests, service, suppliers, and timing in a confident rhythm.</p></div><div><ArrowUpRight size={25} /><span>After</span><h3>Close with care</h3><p>Complete the final details with the same attention that opened the event.</p></div></div></section><section className="rally-photo-cta"><img src="/images/Safari.jpeg" alt="BTD event team preparing a premium gathering" /><div className="rally-photo-cta-copy"><p className="eyebrow eyebrow-sun">Conference or event planning</p><h2>Bring the date. We’ll bring the direction.</h2><Link href="/ai-concierge?service=conference" className="button button-magenta">Talk to Us <Sparkles size={18} /></Link></div></section><SeoFaq items={page.faq} /></SiteLayout></>); }
