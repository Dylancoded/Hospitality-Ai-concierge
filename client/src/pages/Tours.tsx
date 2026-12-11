import { ArrowUpRight, BedDouble, Binoculars, CarFront, Compass, MapPinned, Sparkles, TicketCheck } from "lucide-react";
import { Link } from "wouter";
import { SeoFaq } from "@/components/SeoFaq";
import { PageIntro, SectionHeading, SiteLayout } from "@/components/SiteLayout";
import { seoPageContent } from "@/lib/seoContent";

const faqItems = [
  { question: "What is the best travel agency in Kenya for safari tours?", answer: "BTD Tours designs safari trips, multi-stop itineraries, and bespoke travel experiences in Kenya with accommodation, transport, and local planning included." },
  { question: "Do you organise custom holidays and destination travel in Kenya?", answer: "Yes. We create personalised travel plans for families, couples, groups, and corporate travellers who need a more considered route and better coordination." },
  { question: "Can international travellers book safari and travel experiences through BTD?", answer: "Absolutely. BTD works with local and international clients who need seamless, well-informed travel planning in Kenya and East Africa." },
  { question: "Do you arrange transport and accommodation for travel in Kenya?", answer: "Yes. We coordinate destination stays, transfers, and route planning so the journey feels practical and polished from arrival to departure." },
];

const tourServices = [
  { title: "Destinations", copy: "Select the right landscape, season, and pace for the people travelling.", icon: MapPinned },
  { title: "Packages", copy: "Choose a clear starting itinerary, then make it feel more personal.", icon: TicketCheck },
  { title: "Activities", copy: "Build the days around game drives, culture, rest, and the stories worth making time for.", icon: Binoculars },
  { title: "Accommodation", copy: "Find stays that suit the occasion, group, comfort level, and route.", icon: BedDouble },
  { title: "Transport", copy: "Coordinate the movement between every moment with clarity and care.", icon: CarFront },
  { title: "Customised tours", copy: "Shape the whole route around your dates, interests, and travel style.", icon: Sparkles },
];

export default function Tours() {
  const page = seoPageContent["/tours"];

  return (<> <SiteLayout><PageIntro index="01" eyebrow="BTD Tours" title={page.h1} copy={page.intro} image="/images/Safari.jpeg" motif="journey" /><section className="services-section business-services"><SectionHeading label="Plan the experience" title="Every travel detail, connected." copy="Start with one service or bring us the entire journey. BTD Tours has the right place for both." /><div className="subservice-grid">{tourServices.map((service, index) => { const Icon = service.icon; return <article key={service.title}><div><span>{String(index + 1).padStart(2, "0")}</span><Icon size={25} strokeWidth={1.45} /></div><h3>{service.title}</h3><p>{service.copy}</p></article>; })}</div></section>
<section className="route-method"><div className="route-method-image"><img src="/images/lioness_1.jpeg" alt="Lioness in an East African grassland" /></div><div className="route-method-copy"><SectionHeading label="The BTD Tours method" title="A booking is only one point on the route." /><ol className="numbered-list"><li><span>01</span><div><h3>Start with the reason for the journey</h3><p>Tell us about the people travelling, the dates, and what a good trip needs to feel like.</p></div></li><li><span>02</span><div><h3>Build the route around the right moments</h3><p>Match destinations, stays, activities, and transport to the story you want the journey to tell.</p></div></li><li><span>03</span><div><h3>Travel with the details already considered</h3><p>Receive one clear plan that helps the experience flow from departure to return.</p></div></li></ol></div></section><section className="content-shell experience-callout"><Compass size={40} strokeWidth={1.2} /><div><p className="eyebrow">Ready when your dates are</p><h2>Bring us the first travel thought. We’ll map the rest.</h2></div><Link href="/ai-concierge?service=travel" className="button button-ink">Talk to Us <ArrowUpRight size={18} /></Link></section><SeoFaq items={page.faq} /></SiteLayout></>); }
