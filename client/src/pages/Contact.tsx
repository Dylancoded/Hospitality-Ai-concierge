/** BTD Geo-Expedition Modernism: Contact is a calm, clear conversion point that routes every enquiry to the appropriate BTD specialist. */
import { ArrowUpRight, CheckCircle2, Mail, MessageCircleMore, Phone, Send } from "lucide-react";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { SiteLayout } from "@/components/SiteLayout";
import { btdFunctionsApi } from "@/lib/firebaseFunctions";
import { BTD_CONTACT_DISPLAY, BTD_PHONE_URL, BTD_WHATSAPP_DISPLAY, BTD_WHATSAPP_URL } from "@/lib/whatsapp";

const enquiryTypes = ["BTD Tours", "BTD Events", "BTD Caterers", "Hospitality Consulting", "A broader BTD brief"] as const;
const serviceTypeByEnquiry: Record<(typeof enquiryTypes)[number], "travel" | "event" | "catering" | "consulting" | "accommodation"> = {
  "BTD Tours": "travel",
  "BTD Events": "event",
  "BTD Caterers": "catering",
  "Hospitality Consulting": "consulting",
  "A broader BTD brief": "accommodation",
};

export default function Contact() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitEnquiry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const form = event.currentTarget;
      const formData = new FormData(form);
      const name = String(formData.get("name") ?? "").trim();
      const email = String(formData.get("email") ?? "").trim();
      const phone = String(formData.get("phone") ?? "").trim() || "Not provided";
      const selectedInterest = String(formData.get("interest") ?? "");
      const interest = enquiryTypes.find((type) => type === selectedInterest);
      if (!interest) {
        toast.error("Please choose an enquiry type.");
        return;
      }
      const serviceType = serviceTypeByEnquiry[interest];
      const date = String(formData.get("date") ?? "").trim();
      const message = String(formData.get("message") ?? "").trim();

      const result = await btdFunctionsApi.submitContactBrief({
        idempotencyKey: globalThis.crypto.randomUUID(),
        customer: { name, email, phone },
        intake: {
          serviceType,
          destination: "",
          travelDates: date,
          groupDetails: "",
          budget: "",
          accommodation: "",
          activities: message,
          transport: "",
          venueRequirements: "",
          specialRequirements: message,
          readyForQuote: false,
        },
        additionalComments: `Enquiry type: ${interest}`,
      });

      form.reset();
      if (result.emailQueued) {
        toast.success("Your enquiry has been sent to the BTD team.", {
          description: "A BTD specialist will follow up using the contact details you provided.",
        });
      } else {
        toast.error("Your brief was saved, but the email alert could not be queued.", {
          description: "Please also email info@btdhospitality.co.ke so the team is notified.",
        });
      }
    } catch (error) {
      console.error("[Contact] Brief submission failed", error);
      toast.error("Your enquiry could not be sent. Please try again or contact BTD directly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return <SiteLayout><section className="contact-layout"><aside className="contact-aside"><p className="eyebrow eyebrow-magenta">Bring the outline</p><h2>We’ll help you find the right BTD route.</h2><p>Tell us what you need, when, and how to reach you.</p><a className="contact-whatsapp" href={BTD_WHATSAPP_URL} target="_blank" rel="noreferrer"><span><MessageCircleMore size={20} /></span><div><strong>WhatsApp BTD</strong><small>{BTD_WHATSAPP_DISPLAY}</small></div><ArrowUpRight size={18} /></a><a className="contact-whatsapp" href={BTD_PHONE_URL}><span><Phone size={20} /></span><div><strong>Call BTD</strong><small>{BTD_CONTACT_DISPLAY}</small></div><ArrowUpRight size={18} /></a><a className="contact-whatsapp contact-email" href="mailto:info@btdhospitality.co.ke"><span><Mail size={20} /></span><div><strong>Email us</strong><small>info@btdhospitality.co.ke</small></div><ArrowUpRight size={18} /></a><ul>{["Tell us the date or preferred travel window", "Choose the BTD business line", "Share the shape of the experience"].map((item) => <li key={item}><CheckCircle2 size={17} />{item}</li>)}</ul></aside><form className="brief-form contact-form" onSubmit={submitEnquiry}><div className="form-row"><label>Name<input required maxLength={120} minLength={2} name="name" placeholder="Your name" /></label><label>Email<input required maxLength={320} type="email" name="email" placeholder="you@example.com" /></label></div><div className="form-row"><label>Phone or WhatsApp<input maxLength={50} name="phone" placeholder="Optional" /></label><label>Enquiry type<select required name="interest" defaultValue=""><option value="" disabled>Select a BTD service</option>{enquiryTypes.map((type) => <option key={type} value={type}>{type}</option>)}</select></label></div><label>Date, travel window, or event date<input maxLength={160} name="date" placeholder="Optional" /></label><label>What are you planning?<textarea required maxLength={400} name="message" placeholder="Share the key details, guest numbers, destination, or project goals." /></label><button className="button button-magenta form-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? "Sending your enquiry…" : "Send your enquiry"} <Send size={17} /></button><p className="form-note">BTD receives each enquiry as the beginning of a considered plan.</p></form></section></SiteLayout>;
}
