/**
 * BTD Geo-Expedition Modernism: the enquiry flow is calm, directional, and
 * transparent—a detailed brief that keeps the next step in the visitor's control.
 */
import { ArrowUpRight, Check, Mail, Phone, Send } from "lucide-react";
import { FormEvent } from "react";
import { toast } from "sonner";
import { PageIntro, SiteLayout } from "@/components/SiteLayout";
import { BTD_CONTACT_DISPLAY, BTD_PHONE_URL } from "@/lib/whatsapp";

const interests = ["Game park tours", "Accommodation planning", "Rally road trip", "Event experience", "Hospitality consulting"];

export default function Plan() {
  const submitBrief = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    toast("Your enquiry flow is ready to connect", { description: "Add BTD’s preferred inbox or WhatsApp channel before public launch." });
  };

  return (
    <SiteLayout>
      <PageIntro index="04" eyebrow="Start a conversation" title="Tell us where you’re headed." copy="Give BTD the shape of the brief. We’ll help turn the first thought into a clear, considered next step." image="/images/Safari.jpeg" motif="plan" />
      <section className="plan-layout">
        <aside className="plan-aside"><p className="eyebrow eyebrow-magenta">The first brief</p><h2>Start with the essentials. Build from there.</h2><p>Whether your plan is a solo escape, a group on the road, an event, or an entire hospitality operation, a few clear details make the next conversation more useful.</p><ul><li><Check size={18} /> Tailored to your purpose</li><li><Check size={18} /> Thoughtfully paced</li><li><Check size={18} /> Easy to refine together</li></ul><div className="aside-contact"><p><Mail size={17} /> Add BTD’s enquiry email</p><p><Phone size={17} /><a href={BTD_PHONE_URL}> {BTD_CONTACT_DISPLAY}</a></p></div></aside>
        <form className="brief-form" onSubmit={submitBrief}>
          <div className="form-row"><label>Your name<input name="name" placeholder="Name" required /></label><label>Email address<input type="email" name="email" placeholder="you@example.com" required /></label></div>
          <label>What would you like to plan?<span className="field-hint">Choose every service that applies.</span></label><div className="interest-grid">{interests.map((interest) => <label className="interest-option" key={interest}><input type="checkbox" name="interest" value={interest} /><span>{interest}</span></label>)}</div>
          <div className="form-row"><label>Preferred timing<input name="timing" placeholder="For example, upcoming rally season" /></label><label>Number of guests<input name="guests" placeholder="For example, 4 travellers" /></label></div>
          <label>Tell us about the brief<textarea name="brief" placeholder="What should the experience achieve? What details matter most?" rows={5} /></label>
          <button className="button button-magenta form-submit" type="submit">Send the first brief <Send size={18} /></button>
          <p className="form-note">This presentation form is ready to be connected to BTD’s preferred email, CRM, or WhatsApp workflow.</p>
        </form>
      </section>
      <section className="closing-cta plan-closing"><p className="eyebrow eyebrow-sun">Move from idea to itinerary</p><h2>Exceptional service begins<br />with a clear brief.</h2><a className="button button-light" href="mailto:hello@example.com">Email BTD <ArrowUpRight size={18} /></a></section>
    </SiteLayout>
  );
}
