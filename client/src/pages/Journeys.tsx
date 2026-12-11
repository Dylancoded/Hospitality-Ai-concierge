/**
 * BTD Geo-Expedition Modernism: guide-led travel is structured like a route—
 * elegant image apertures, precise labels, and practical planning information.
 */
import { ArrowUpRight, BedDouble, Compass, Map, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { PageIntro, SectionHeading, SiteLayout } from "@/components/SiteLayout";

const pillars = [
  { icon: Compass, title: "Game park experiences", copy: "Create a day—or a sequence of days—around the landscapes, wildlife, pace, and company that matter to you." },
  { icon: BedDouble, title: "Stay beautifully", copy: "Find accommodation aligned with your route, comfort, group needs, and the kind of story you want the trip to tell." },
  { icon: Map, title: "Travel with shape", copy: "From local transfers to a wider road itinerary, we connect the journey so it feels like one considered whole." },
  { icon: ShieldCheck, title: "Details accounted for", copy: "Briefs, timing, guest considerations, and practical coordination stay visible from planning through to arrival." },
];

export default function Journeys() {
  return (
    <SiteLayout>
      <PageIntro index="01" eyebrow="Journeys & stays" title="The wild, with a plan behind it." copy="BTD curates game park tours, accommodation, and the movement between them—so the experience feels expansive, not complicated." image="/images/lioness_1.jpeg" motif="journey" />
      <section className="content-shell journey-intro">
        <div><p className="eyebrow eyebrow-magenta">Beyond a booking</p><h2>Travel has more character when the logistics have less.</h2></div>
        <p className="lede">Whether it is a focused wildlife escape, a special occasion, or a group with a shared reason to travel, BTD designs the route with clear eyes and a host’s instinct.</p>
      </section>
      <section className="content-shell pillars-section">
        {pillars.map((pillar, index) => { const Icon = pillar.icon; return <article className="pillar" key={pillar.title}><div className="pillar-number">0{index + 1}</div><Icon size={30} strokeWidth={1.4} /><h3>{pillar.title}</h3><p>{pillar.copy}</p></article>; })}
      </section>
      <section className="route-method">
        <div className="route-method-image"><img src="/images/Safari.jpeg" alt="Safari road through the savannah" /></div>
        <div className="route-method-copy"><SectionHeading label="How it comes together" title="A well-made itinerary has room to breathe." /><ol className="numbered-list"><li><span>01</span><div><h3>Set the intention</h3><p>Share the occasion, travelling party, desired energy, and non-negotiables.</p></div></li><li><span>02</span><div><h3>Shape the route</h3><p>We bring together park time, stays, movement, and practical priorities.</p></div></li><li><span>03</span><div><h3>Travel with confidence</h3><p>Receive a clear plan that lets you be present for the experience itself.</p></div></li></ol></div>
      </section>
      <section className="content-shell experience-callout"><Sparkles size={34} strokeWidth={1.3} /><div><p className="eyebrow">Make the first move</p><h2>Tell us what you want the journey to feel like.</h2></div><Link className="button button-ink" href="/plan">Plan a journey <ArrowUpRight size={18} /></Link></section>
    </SiteLayout>
  );
}
