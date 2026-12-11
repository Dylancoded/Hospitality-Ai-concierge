/**
 * BTD Geo-Expedition Modernism: the rally page uses dynamic road lines,
 * kinetic but controlled visual pacing, and operational clarity for event days.
 */
import { ArrowUpRight, CalendarRange, CarFront, FlagTriangleRight, RadioTower, Route } from "lucide-react";
import { Link } from "wouter";
import { PageIntro, SectionHeading, SiteLayout } from "@/components/SiteLayout";

const rallySupports = [
  { icon: CarFront, title: "Road-trip planning", copy: "A compelling route, a practical rhythm, and places to pause with purpose." },
  { icon: CalendarRange, title: "Rally-day experiences", copy: "Make the most of motorsport energy with travel and guest moments designed around the programme." },
  { icon: RadioTower, title: "Event coordination", copy: "Align arrivals, stays, transfers, and on-the-ground details around the live event." },
];

export default function RallyEvents() {
  return (
    <SiteLayout>
      <PageIntro index="02" eyebrow="Rally & live experiences" title="Built for the road ahead." copy="BTD turns rally season and live events into a route worth taking—combining road-trip spirit with an attentive operational hand." image="/images/Safari.jpeg" motif="rally" />
      <section className="content-shell rally-opening"><div><p className="eyebrow eyebrow-magenta">When the energy is live</p><h2>Keep the action moving. Keep the guest experience grounded.</h2></div><p className="lede">Rally days are full of pace, change, and remarkable landscapes. BTD helps you shape the travel around the moment, giving groups and guests a more coherent way to be part of it.</p></section>
      <section className="rally-band"><div className="rally-band-route" aria-hidden="true"><Route size={160} strokeWidth={0.55} /></div><div className="content-shell"><SectionHeading label="From convoy to camp" title="The road-trip layer of the experience." /><div className="support-grid">{rallySupports.map((support, index) => {const Icon = support.icon; return <article key={support.title}><span>0{index + 1}</span><Icon size={30} strokeWidth={1.4} /><h3>{support.title}</h3><p>{support.copy}</p></article>;})}</div></div></section>
      <section className="content-shell event-sequence"><div className="event-sequence-title"><p className="eyebrow">A disciplined kind of adventure</p><h2>One route. The right support at every turn.</h2></div><div className="sequence-steps"><div><FlagTriangleRight size={26} strokeWidth={1.4} /><span>Before</span><h3>Map the moment</h3><p>Define your group, access needs, route, and base.</p></div><div><CarFront size={26} strokeWidth={1.4} /><span>During</span><h3>Move with the event</h3><p>Keep timing, stays, and guest movement in sync.</p></div><div><ArrowUpRight size={26} strokeWidth={1.4} /><span>After</span><h3>Leave on a high</h3><p>Close the route with the same care it began with.</p></div></div></section>
      <section className="rally-photo-cta"><img src="/images/Safari.jpeg" alt="4x4 road trip on a gravel track" /><div className="rally-photo-cta-copy"><p className="eyebrow eyebrow-sun">Make a weekend of it</p><h2>The rally is the headline.<br />Your experience is the whole story.</h2><Link className="button button-magenta" href="/plan">Plan your rally route <ArrowUpRight size={18} /></Link></div></section>
    </SiteLayout>
  );
}
