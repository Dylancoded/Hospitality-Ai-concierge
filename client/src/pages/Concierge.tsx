import { useAuth } from "@/_core/hooks/useAuth";
import { ConciergeSuccess } from "@/components/ConciergeFeedback";
import { SiteLayout } from "@/components/SiteLayout";
import AIChatBox, { type Message } from "@/components/AIChatBox";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { askConciergeGuest, resetConciergeGuestSession } from "@/lib/conciergeGuest";
import { btdFunctionsApi, type ConciergeChatMessage } from "@/lib/firebaseFunctions";
import { firebaseAuth } from "@/lib/firebaseAuth";
import { executeRecaptcha } from "@/lib/recaptcha";
import { ArrowRight, BedDouble, BriefcaseBusiness, CalendarDays, CarFront, CheckCircle2, Compass, FileText, MessageCircleMore, ShieldCheck, UtensilsCrossed, UsersRound } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

type ServiceType = "travel" | "conference" | "event" | "accommodation" | "transport" | "consulting" | "catering";
type Intake = {
  serviceType: ServiceType;
  destination: string;
  travelDates: string;
  groupDetails: string;
  budget: string;
  accommodation: string;
  activities: string;
  transport: string;
  venueRequirements: string;
  specialRequirements: string;
  readyForQuote: boolean;
};

const serviceLabels: Record<ServiceType, string> = {
  travel: "Travel & experiences",
  conference: "Conference planning",
  event: "Event planning",
  accommodation: "Accommodation",
  transport: "Transport",
  consulting: "Consulting",
  catering: "Catering",
};

const LIVE_BRIEF_STORAGE_KEY = "btd-concierge-live-brief";
const serviceTypes = Object.keys(serviceLabels) as ServiceType[];

function readSavedIntake(): Intake | null {
  try {
    const saved = window.localStorage.getItem(LIVE_BRIEF_STORAGE_KEY);
    if (!saved) return null;
    const value: unknown = JSON.parse(saved);
    if (!value || typeof value !== "object") return null;
    const record = value as Partial<Intake>;
    if (!record.serviceType || !serviceTypes.includes(record.serviceType)) return null;

    return {
      ...initialIntake(record.serviceType),
      ...Object.fromEntries(
        ["destination", "travelDates", "groupDetails", "budget", "accommodation", "activities", "transport", "venueRequirements", "specialRequirements"]
          .filter(key => typeof record[key as keyof Intake] === "string")
          .map(key => [key, record[key as keyof Intake]]),
      ),
      readyForQuote: record.readyForQuote === true,
    };
  } catch {
    return null;
  }
}

function saveLiveBrief(intake: Intake) {
  try {
    window.localStorage.setItem(LIVE_BRIEF_STORAGE_KEY, JSON.stringify(intake));
  } catch {
    // Keep the in-memory brief usable when browser storage is unavailable.
  }
}

function clearSavedLiveBrief() {
  try {
    window.localStorage.removeItem(LIVE_BRIEF_STORAGE_KEY);
  } catch {
    // Storage cleanup must not affect a successful submission.
  }
}

const serviceOpeners: Record<ServiceType, string> = {
  travel: "Welcome to BTD’s travel concierge. I’ll help turn the first idea into a clear brief for our team. Where would you like to travel, and when are you considering going?",
  conference: "Let’s shape the conference brief. What is the occasion, and when and where are you considering holding it?",
  event: "Let’s shape the event brief. What are you bringing people together to celebrate, gather around, or achieve?",
  accommodation: "Let’s shape the stay. Where and when do you need accommodation, and who will be staying?",
  transport: "Let’s shape the movement plan. What route, dates, passengers, and timing should we start with?",
  consulting: "Let’s shape the consulting brief. What hospitality or experience challenge would you like BTD to help solve?",
  catering: "Let’s shape the catering brief. What is the occasion, guest count, date, and menu direction?",
};

const initialIntake = (serviceType: ServiceType): Intake => ({
  serviceType,
  destination: "",
  travelDates: "",
  groupDetails: "",
  budget: "",
  accommodation: "",
  activities: "",
  transport: "",
  venueRequirements: "",
  specialRequirements: "",
  readyForQuote: false,
});

function firebaseErrorCode(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && typeof error.code === "string"
    ? error.code
    : "unknown";
}

function logFirebaseError(action: string, error: unknown) {
  const code = firebaseErrorCode(error);
  console.error(`[Concierge] ${action} failed (${code})`, error);
  return code;
}

function getInitialService(): ServiceType {
  const service = new URLSearchParams(window.location.search).get("service");
  return service && service in serviceLabels ? service as ServiceType : "travel";
}

export default function Concierge() {
  const { isAuthenticated, loading: isAuthLoading } = useAuth();
  const [serviceType, setServiceType] = useState<ServiceType>(() => readSavedIntake()?.serviceType ?? getInitialService());
  const [intake, setIntake] = useState<Intake>(() => readSavedIntake() ?? initialIntake(getInitialService()));
  const [messages, setMessages] = useState<Message[]>(() => [{ role: "assistant", content: serviceOpeners[readSavedIntake()?.serviceType ?? getInitialService()] }]);
  const [conversation, setConversation] = useState<ConciergeChatMessage[]>([]);
  const [contact, setContact] = useState({ name: "", email: "", phone: "", comments: "", password: "" });
  const [isQuoteFormOpen, setIsQuoteFormOpen] = useState(false);
  const [isSubmittingBrief, setIsSubmittingBrief] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const conversationIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (reference) return;
    saveLiveBrief(intake);
  }, [intake, reference]);

  const selectService = (next: ServiceType) => {
    const nextIntake = initialIntake(next);
    saveLiveBrief(nextIntake);
    setServiceType(next);
    setIntake(nextIntake);
    setMessages([{ role: "assistant", content: serviceOpeners[next] }]);
    setConversation([]);
    setReference(null);
    setIsQuoteFormOpen(false);
    setChatError(null);
    conversationIdRef.current = null;
    resetConciergeGuestSession();
  };

  const handleSend = async (content: string) => {
    if (isChatLoading) return;
    saveLiveBrief(intake);
    setIsChatLoading(true);
    setChatError(null);
    setConversation(current => [...current, { role: "user", content }]);
    setMessages(current => [...current, { role: "user", content }]);

    try {
      const transcript = conversation.map(message => `${message.role === "user" ? "Guest" : "Concierge"}: ${message.content}`).join("\n");
      const request = [
        `The guest is exploring ${serviceLabels[serviceType]}.`,
        `Known brief details: ${JSON.stringify(intake)}.`,
        transcript ? `Conversation so far:\n${transcript}` : "",
        `Guest's new question: ${content}`,
        'After your conversational reply, append the latest known trip details as JSON inside <btd_brief>...</btd_brief>. Use these exact keys: destination, travelDates, groupDetails, budget, transport, activities. Set unknown values to empty strings. Do not put this block anywhere else in your reply.',
      ].filter(Boolean).join("\n\n");
      const result = await askConciergeGuest(request);
      setIntake(current => ({ ...current, ...result.attributes }));
      setConversation(current => [...current, { role: "assistant", content: result.response }]);
      setMessages(current => [...current, { role: "assistant", content: result.response }]);
    } catch (error) {
      console.error("[Concierge] Lightspace request failed", error);
      const message = error instanceof Error && error.message
        ? error.message
        : "The Concierge could not respond. Please try again.";
      setChatError(message);
      toast.error("The Concierge could not respond. Please try again.");
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmittingBrief || isAuthLoading) return;
    setIsSubmittingBrief(true);
    try {
      await executeRecaptcha("SUBMIT_BRIEF");
      let user = firebaseAuth.currentUser;

      if (!user && contact.password.trim()) {
        try {
          user = (await createUserWithEmailAndPassword(firebaseAuth, contact.email.trim(), contact.password)).user;
        } catch (createError) {
          const code = logFirebaseError("Account creation", createError);
          if (code === "auth/email-already-in-use") {
            toast.info(`${code}: signing in with this account.`);
            try {
              user = (await signInWithEmailAndPassword(firebaseAuth, contact.email.trim(), contact.password)).user;
            } catch (signInError) {
              const signInCode = logFirebaseError("Account sign-in", signInError);
              toast.error(`${signInCode}: the brief will be saved as a guest request.`);
            }
          } else {
            toast.error(`${code}: account setup failed. The brief will be saved as a guest request.`);
          }
        }
      }

      const liveBrief = {
        serviceType,
        destination: intake.destination,
        dates: intake.travelDates,
        pax: intake.groupDetails,
        budget: intake.budget,
        transportation: intake.transport,
        activities: intake.activities,
        customerName: contact.name.trim(),
        email: contact.email.trim(),
        phone: contact.phone.trim(),
      };

      const result = await btdFunctionsApi.submitConciergeBrief({
        idempotencyKey: globalThis.crypto.randomUUID(),
        customer: {
          name: liveBrief.customerName,
          email: liveBrief.email,
          phone: liveBrief.phone,
        },
        intake,
        conversation,
        additionalComments: contact.comments.trim(),
      });
      clearSavedLiveBrief();
      setIntake(initialIntake(serviceType));
      setConversation([]);
      setMessages([{ role: "assistant", content: serviceOpeners[serviceType] }]);
      setReference(result.reference);
      if (result.emailQueued) {
        toast.success("Your brief is with the BTD team.");
      } else {
        toast.error("Your brief was saved, but the email alert could not be queued.", {
          description: "Please also email info@btdhospitality.co.ke so the team is notified.",
        });
      }
    } catch (error) {
      const code = logFirebaseError("Brief submission", error);
      if (code !== "unknown") {
        toast.error(`${code}: your brief could not be saved. Please try again.`);
      } else {
        toast.error("Security verification could not be completed. Please try again.");
      }
    } finally {
      setIsSubmittingBrief(false);
    }
  };

  return <SiteLayout>
    <section className="concierge-hero">
      <div className="concierge-hero-copy">
        <p className="route-label"><span>BTD</span> Travel Concierge</p>
        <h1>A considered route,<br /><i>from the first thought.</i></h1>
        <p>Tell us about your trip or event. A BTD specialist will review your brief and follow up.</p>
        <div className="concierge-trust-row"><span><ShieldCheck size={16} /> Human-reviewed</span><span><CheckCircle2 size={16} /> No automatic bookings</span></div>
      </div>
      <div className="concierge-hero-side"><p className="eyebrow eyebrow-sun">The handover</p><ol><li><span>01</span> Shape the brief</li><li><span>02</span> Request a quotation</li><li><span>03</span> BTD verifies the details</li></ol></div>
    </section>

    <section className="concierge-workspace">
      <div className="concierge-workspace-heading"><div><p className="eyebrow eyebrow-magenta">Start your concierge brief</p><h2>What are we planning?</h2></div><p>Choose a service and answer a few focused questions.</p></div>
      <div className="concierge-service-tabs" role="tablist" aria-label="Concierge service type">
        {([ ["travel", Compass], ["conference", UsersRound], ["event", CalendarDays], ["accommodation", BedDouble], ["transport", CarFront], ["consulting", BriefcaseBusiness], ["catering", UtensilsCrossed] ] as const).map(([value, Icon]) => <button key={value} type="button" role="tab" aria-selected={serviceType === value} className={serviceType === value ? "is-active" : ""} onClick={() => selectService(value)}><Icon size={19} /> {serviceLabels[value]}</button>)}
      </div>

      {reference ? <div className="concierge-submitted"><ConciergeSuccess reference={reference} /></div> : <>
        <div className="concierge-grid">
          <div className="concierge-chat-wrap">
            <div className="concierge-chat-topline"><div><span className="ai-pulse"><MessageCircleMore size={15} /></span><strong>BTD Concierge</strong></div><span>Ready when you are</span></div>
            {chatError ? <p role="alert" className="concierge-chat-error">{chatError}</p> : null}
            <AIChatBox messages={messages} onSendMessage={handleSend} isLoading={isChatLoading} height="520px" placeholder="Tell BTD what you are planning..." />
          </div>
          <aside className="concierge-brief-panel" aria-label="Your live brief">
            <div className="concierge-form-intro"><div className="brief-icon"><FileText size={22} /></div><div><p className="eyebrow eyebrow-magenta">Your live brief</p><h3>Details collected so far</h3></div></div>
            <div className="concierge-brief-summary">
              {([ ["Destination", intake.destination], ["Dates", intake.travelDates], ["Pax", intake.groupDetails], ["Budget", intake.budget], ["Transportation", intake.transport], ["Activities", intake.activities] ] as const).map(([label, value]) => <div className="concierge-brief-fact" key={label}><span>{label}</span><strong>{value || "Not yet shared"}</strong></div>)}
              <div className="concierge-brief-caveat"><ShieldCheck size={17} /><p>Recommendations and estimates are subject to supplier availability, verification, and final confirmation by BTD.</p></div>
            </div>
            {isQuoteFormOpen ? <div className="concierge-quote-form">
              <div className="concierge-contact-heading"><p className="eyebrow eyebrow-magenta">Request a quotation</p><h3>Where should BTD send the next step?</h3></div>
              <form onSubmit={handleSubmit}>
                <div className="concierge-form-grid concierge-contact-grid"><label>Your name<input required value={contact.name} onChange={event => setContact(current => ({ ...current, name: event.target.value }))} placeholder="Your name" /></label><label>Email<input required type="email" value={contact.email} onChange={event => setContact(current => ({ ...current, email: event.target.value }))} placeholder="you@example.com" /></label><label>Phone or WhatsApp<input required value={contact.phone} onChange={event => setContact(current => ({ ...current, phone: event.target.value }))} placeholder="Your number" /></label>{!isAuthenticated && <label>Password (optional)<input minLength={6} type="password" autoComplete="new-password" value={contact.password} onChange={event => setContact(current => ({ ...current, password: event.target.value }))} placeholder="Leave blank to send as a guest" /></label>}<label>Anything else BTD should know<textarea value={contact.comments} onChange={event => setContact(current => ({ ...current, comments: event.target.value }))} placeholder="An important preference, concern, or question" /></label></div>
                <button className="button button-magenta" type="submit" disabled={isSubmittingBrief || isAuthLoading}>{isSubmittingBrief ? "Saving brief..." : "Request a quote"} <ArrowRight size={17} /></button>
              </form>
              <button className="concierge-quote-cancel" type="button" onClick={() => setIsQuoteFormOpen(false)}>Back to the live brief</button>
            </div> : <button className="button button-magenta concierge-quote-button" type="button" onClick={() => setIsQuoteFormOpen(true)}>Request a quote ↗</button>}
          </aside>
        </div>
      </>}
    </section>


  </SiteLayout>;
}
