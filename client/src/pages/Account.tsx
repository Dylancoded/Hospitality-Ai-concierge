import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { SiteLayout } from "@/components/SiteLayout";
import { trpc } from "@/lib/trpc";
import type { CustomerConciergeRequest } from "../../../server/conciergeStore";
import { ArrowUpRight, Check, CircleAlert, Clock3, FileText, Loader2, LogOut, MessageCircleMore, Pencil, Plus, Save, Sparkles, Trash2, UserRound } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";

const statusLabels = {
  new: "Request received",
  under_review: "Under review",
  contacted: "BTD is in touch",
  negotiating: "Building your options",
  quotation_sent: "Quotation ready",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Closed",
} as const;

const statusSteps = ["new", "under_review", "contacted", "negotiating", "quotation_sent", "confirmed", "completed"] as const;
const travellerTypes = { adult: "Adult", child: "Child", infant: "Infant" } as const;
type Status = keyof typeof statusLabels;
type Request = CustomerConciergeRequest;
type TravellerType = keyof typeof travellerTypes;
type TravellerForm = { id?: string; fullName: string; travellerType: TravellerType; nationality: string; dietaryRequirements: string; accessibilityNeeds: string; notes: string };

function emptyTraveller(): TravellerForm {
  return { fullName: "", travellerType: "adult", nationality: "", dietaryRequirements: "", accessibilityNeeds: "", notes: "" };
}

function formatDate(timestamp: number) {
  return new Intl.DateTimeFormat("en-KE", { dateStyle: "medium", timeStyle: "short" }).format(new Date(timestamp));
}

function serviceName(value: string) {
  const labels: Record<string, string> = {
    travel: "Travel & experiences",
    conference: "Conference planning",
    event: "Event planning",
    accommodation: "Accommodation",
    transport: "Transport",
    consulting: "Consulting",
    catering: "Catering",
  };
  return labels[value] ?? value.charAt(0).toUpperCase() + value.slice(1);
}

function statusIndex(status: Status) {
  const index = statusSteps.indexOf(status as (typeof statusSteps)[number]);
  return index < 0 ? 0 : index;
}

function RequestProgress({ status }: { status: Status }) {
  if (status === "cancelled") {
    return <div className="account-cancelled"><CircleAlert size={17} /> This request has been closed. Contact BTD if you would like to reopen the conversation.</div>;
  }
  const currentIndex = statusIndex(status);
  return <div className="account-progress" aria-label={`Request status: ${statusLabels[status]}`}>{statusSteps.map((step, index) => <div className={index <= currentIndex ? "is-complete" : ""} key={step}><span>{index < currentIndex ? <Check size={12} /> : index + 1}</span><small>{statusLabels[step]}</small></div>)}</div>;
}

export function CustomerConversationHistory({ request }: { request: Pick<Request, "conversation" | "submittedAt" | "updatedAt" | "intake"> }) {
  const messages = request.conversation.filter(message => message.content.trim());
  if (!messages.length) return null;

  return <details className="account-conversation-history">
    <summary><MessageCircleMore size={17} /><span>View conversation history</span><small>{messages.length} {messages.length === 1 ? "message" : "messages"}</small></summary>
    <div className="account-conversation-meta"><span>{serviceName(request.intake.serviceType)} brief</span><span>Started {formatDate(request.submittedAt)}</span><span>Updated {formatDate(request.updatedAt)}</span></div>
    <div className="account-conversation-transcript">{messages.map((message, index) => <div className={`account-conversation-message account-conversation-${message.role}`} key={`${message.role}-${index}`}><span>{message.role === "user" ? "You" : "BTD Concierge"}</span><p>{message.content}</p></div>)}</div>
  </details>;
}

function QuotationCard({ request }: { request: Request }) {
  if (!request.quotation) return <div className="account-quote-pending"><Clock3 size={18} /><div><strong>Your quotation is being prepared.</strong><span>BTD will add verified options and pricing here when the review is complete.</span></div></div>;
  const quotation = request.quotation;
  return <section className="account-quotation"><div className="account-quotation-heading"><span className="account-quote-icon"><FileText size={20} /></span><div><p className="eyebrow eyebrow-magenta">BTD quotation</p><h3>{quotation.title}</h3></div></div><p className="account-quotation-summary">{quotation.summary}</p><div className="account-quotation-facts"><div><span>Total guide</span><strong>{quotation.amount || "To be confirmed"}</strong></div><div><span>Currency</span><strong>{quotation.currency || "KES"}</strong></div>{quotation.validUntil && <div><span>Valid until</span><strong>{quotation.validUntil}</strong></div>}</div>{quotation.includedItems.length > 0 && <div className="account-included"><span>Included in this quotation</span><ul>{quotation.includedItems.map(item => <li key={item}><Check size={15} />{item}</li>)}</ul></div>}{quotation.notes && <p className="account-quotation-notes"><strong>BTD note</strong>{quotation.notes}</p>}<p className="account-quotation-disclaimer">This quotation is subject to final BTD confirmation and supplier availability.</p></section>;
}

function AccountShell({ children }: { children: React.ReactNode }) {
  return <SiteLayout><section className="account-page">{children}</section></SiteLayout>;
}

export default function Account() {
  const { user, loading: authLoading, isAuthenticated, logout } = useAuth();
  const utils = trpc.useUtils();
  const requests = trpc.concierge.mine.useQuery(undefined, { enabled: isAuthenticated, retry: false });
  const profile = trpc.customer.profile.useQuery(undefined, { enabled: isAuthenticated, retry: false });
  const travellers = trpc.customer.travellers.useQuery(undefined, { enabled: isAuthenticated, retry: false });
  const [profileForm, setProfileForm] = useState({ displayName: "", phone: "", company: "", preferredContact: "email" as "email" | "phone" | "whatsapp", homeCity: "" });
  const [travellerForm, setTravellerForm] = useState<TravellerForm>(emptyTraveller);
  const [travellerEditorOpen, setTravellerEditorOpen] = useState(false);

  useEffect(() => {
    if (profile.data) setProfileForm({ displayName: profile.data.displayName, phone: profile.data.phone, company: profile.data.company, preferredContact: profile.data.preferredContact, homeCity: profile.data.homeCity });
  }, [profile.data]);

  const updateProfile = trpc.customer.updateProfile.useMutation({
    onSuccess: async () => { await utils.customer.profile.invalidate(); toast.success("Your profile has been saved."); },
    onError: () => toast.error("Your profile could not be saved. Please try again."),
  });
  const saveTraveller = trpc.customer.saveTraveller.useMutation({
    onSuccess: async () => { await utils.customer.travellers.invalidate(); setTravellerForm(emptyTraveller()); setTravellerEditorOpen(false); toast.success("Saved traveller details updated."); },
    onError: () => toast.error("Those traveller details could not be saved. Please check the fields and try again."),
  });
  const deleteTraveller = trpc.customer.deleteTraveller.useMutation({
    onSuccess: async () => { await utils.customer.travellers.invalidate(); toast.success("Saved traveller removed."); },
    onError: () => toast.error("That traveller could not be removed."),
  });

  const handleProfileSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateProfile.mutate(profileForm);
  };

  const handleTravellerSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    saveTraveller.mutate(travellerForm);
  };

  const editTraveller = (id: string) => {
    const existing = travellers.data?.find(traveller => traveller.id === id);
    if (!existing) return;
    setTravellerForm({ id: existing.id, fullName: existing.fullName, travellerType: existing.travellerType, nationality: existing.nationality, dietaryRequirements: existing.dietaryRequirements, accessibilityNeeds: existing.accessibilityNeeds, notes: existing.notes });
    setTravellerEditorOpen(true);
  };

  const removeTraveller = (id: string) => {
    if (window.confirm("Remove this saved traveller from your account?")) deleteTraveller.mutate({ id });
  };

  if (authLoading) return <AccountShell><div className="account-state account-state-loading"><Loader2 className="animate-spin" size={28} /><p>Preparing your BTD account…</p></div></AccountShell>;

  if (!isAuthenticated) return <AccountShell><div className="account-gate"><div className="account-gate-mark"><Sparkles size={23} /></div><p className="eyebrow eyebrow-magenta">Your BTD account</p><h1>Keep the whole route<br /><i>in view.</i></h1><p>Sign in to track the travel, event, accommodation, or transport requests you have sent to BTD—and view quotations prepared for you.</p><button type="button" className="button button-magenta" onClick={() => startLogin()}>Sign in to continue <ArrowUpRight size={18} /></button><p className="account-gate-note">New here? Sending your first quote request will take you through the same secure sign-in flow.</p></div></AccountShell>;

  return <AccountShell>
    <div className="account-header"><div><p className="eyebrow eyebrow-magenta">Your BTD account</p><h1>Welcome back,<br /><i>{profile.data?.displayName?.split(" ")[0] || user?.name?.split(" ")[0] || "traveller"}.</i></h1><p>Track every brief from first request to final quotation. Your BTD team will keep the details moving here.</p></div><div className="account-header-actions"><span>{profile.data?.email || user?.email || "Signed in"}</span><button type="button" className="account-signout" onClick={() => void logout()}><LogOut size={15} /> Sign out</button></div></div>

    <div className="account-personal-grid">
      <section className="account-profile-section"><div className="account-section-heading"><div className="account-section-icon"><UserRound size={20} /></div><div><p className="eyebrow eyebrow-sun">Your details</p><h2>Profile</h2></div></div><p className="account-section-copy">Keep the essentials ready for faster, more considered handovers. Your sign-in email is managed by your secure account.</p>{profile.isLoading ? <div className="account-inline-loading"><Loader2 className="animate-spin" size={18} /> Loading profile…</div> : <form className="account-profile-form" onSubmit={handleProfileSubmit}><label>Name<input required value={profileForm.displayName} onChange={event => setProfileForm({ ...profileForm, displayName: event.target.value })} placeholder="Your name" /></label><label>Email<input value={profile.data?.email || user?.email || ""} readOnly disabled /></label><label>Phone<input value={profileForm.phone} onChange={event => setProfileForm({ ...profileForm, phone: event.target.value })} placeholder="Phone or WhatsApp number" /></label><label>Company or organisation<input value={profileForm.company} onChange={event => setProfileForm({ ...profileForm, company: event.target.value })} placeholder="Optional" /></label><label>Preferred contact<select value={profileForm.preferredContact} onChange={event => setProfileForm({ ...profileForm, preferredContact: event.target.value as typeof profileForm.preferredContact })}><option value="email">Email</option><option value="phone">Phone</option><option value="whatsapp">WhatsApp</option></select></label><label>Home city<input value={profileForm.homeCity} onChange={event => setProfileForm({ ...profileForm, homeCity: event.target.value })} placeholder="e.g. Nairobi" /></label><button className="button button-dark" type="submit" disabled={updateProfile.isPending}><Save size={16} />{updateProfile.isPending ? "Saving…" : "Save profile"}</button></form>}</section>

      <section className="account-travellers-section"><div className="account-section-heading"><div className="account-section-icon account-section-icon-magenta"><UserRound size={20} /></div><div><p className="eyebrow eyebrow-magenta">Ready when you are</p><h2>Saved travellers</h2></div></div><p className="account-section-copy">Save the people you travel with so future BTD briefs can move faster. We only keep practical planning details here—never passport or payment information.</p>{travellers.isLoading ? <div className="account-inline-loading"><Loader2 className="animate-spin" size={18} /> Loading travellers…</div> : <>{travellers.data?.length ? <div className="saved-traveller-list">{travellers.data.map(traveller => <article className="saved-traveller-card" key={traveller.id}><div className="saved-traveller-avatar">{traveller.fullName.charAt(0).toUpperCase()}</div><div className="saved-traveller-info"><strong>{traveller.fullName}</strong><span>{travellerTypes[traveller.travellerType]}{traveller.nationality ? ` · ${traveller.nationality}` : ""}</span>{(traveller.dietaryRequirements || traveller.accessibilityNeeds || traveller.notes) && <small>{[traveller.dietaryRequirements, traveller.accessibilityNeeds, traveller.notes].filter(Boolean).join(" · ")}</small>}</div><div className="saved-traveller-actions"><button type="button" aria-label={`Edit ${traveller.fullName}`} onClick={() => editTraveller(traveller.id)}><Pencil size={15} /></button><button type="button" aria-label={`Remove ${traveller.fullName}`} onClick={() => removeTraveller(traveller.id)} disabled={deleteTraveller.isPending}><Trash2 size={15} /></button></div></article>)}</div> : <div className="saved-traveller-empty"><span>No saved travellers yet.</span><small>Add the people, families, or delegates who commonly appear in your briefs.</small></div>}<button type="button" className="account-add-traveller" onClick={() => { setTravellerForm(emptyTraveller()); setTravellerEditorOpen(true); }}><Plus size={16} /> Add traveller</button></>}</section>
    </div>

    {travellerEditorOpen && <section className="account-traveller-editor"><div className="account-section-heading"><div className="account-section-icon account-section-icon-sun"><UserRound size={20} /></div><div><p className="eyebrow eyebrow-sun">Saved details</p><h2>{travellerForm.id ? "Edit traveller" : "Add a traveller"}</h2></div></div><form className="account-traveller-form" onSubmit={handleTravellerSubmit}><label>Full name<input required value={travellerForm.fullName} onChange={event => setTravellerForm({ ...travellerForm, fullName: event.target.value })} placeholder="Traveller name" /></label><label>Traveller type<select value={travellerForm.travellerType} onChange={event => setTravellerForm({ ...travellerForm, travellerType: event.target.value as TravellerType })}><option value="adult">Adult</option><option value="child">Child</option><option value="infant">Infant</option></select></label><label>Nationality<input value={travellerForm.nationality} onChange={event => setTravellerForm({ ...travellerForm, nationality: event.target.value })} placeholder="Optional" /></label><label>Dietary requirements<input value={travellerForm.dietaryRequirements} onChange={event => setTravellerForm({ ...travellerForm, dietaryRequirements: event.target.value })} placeholder="Optional" /></label><label>Accessibility needs<input value={travellerForm.accessibilityNeeds} onChange={event => setTravellerForm({ ...travellerForm, accessibilityNeeds: event.target.value })} placeholder="Optional" /></label><label>Planning notes<textarea value={travellerForm.notes} onChange={event => setTravellerForm({ ...travellerForm, notes: event.target.value })} placeholder="Anything BTD should keep in mind" /></label><div className="account-traveller-form-actions"><button type="button" className="account-cancel-button" onClick={() => setTravellerEditorOpen(false)}>Cancel</button><button className="button button-magenta" type="submit" disabled={saveTraveller.isPending}><Save size={16} />{saveTraveller.isPending ? "Saving…" : "Save traveller"}</button></div></form></section>}

    {requests.isLoading ? <div className="account-state"><Loader2 className="animate-spin" size={22} /><p>Loading your requests…</p></div> : requests.error ? <div className="account-state account-state-error"><CircleAlert size={26} /><h2>We could not load your requests.</h2><p>Please refresh and try again. Your account is still secure.</p></div> : !requests.data?.length ? <div className="account-empty"><div className="account-empty-icon"><MessageCircleMore size={25} /></div><p className="eyebrow eyebrow-sun">Your first brief starts here</p><h2>Nothing submitted yet.</h2><p>When you ask BTD for a quotation, your request and its progress will appear in this account space.</p><Link href="/ai-concierge" className="button button-magenta">Talk to Us <ArrowUpRight size={18} /></Link></div> : <div className="account-request-list"><div className="account-list-heading"><div><p className="eyebrow eyebrow-sun">Your requests</p><h2>{requests.data.length} {requests.data.length === 1 ? "brief" : "briefs"} in motion.</h2></div><Link href="/ai-concierge" className="text-link">Talk to Us <ArrowUpRight size={17} /></Link></div>{requests.data.map(request => <article className="account-request-card" key={request.id}><div className="account-request-card-top"><div><p className="eyebrow eyebrow-magenta">{statusLabels[request.status as Status]}</p><h3>{request.intake.destination || serviceName(request.intake.serviceType)}</h3><span>Submitted {formatDate(request.submittedAt)}</span></div><span className={`account-status-pill account-status-${request.status}`}>{statusLabels[request.status as Status]}</span></div><div className="account-request-facts"><div><span>Service</span><strong>{serviceName(request.intake.serviceType)}</strong></div><div><span>Dates</span><strong>{request.intake.travelDates || "To be confirmed"}</strong></div><div><span>Group</span><strong>{request.intake.groupDetails || "To be confirmed"}</strong></div></div>{request.travellers.length > 0 && <div className="account-request-travellers"><span>Travellers on this brief</span><div>{request.travellers.map(traveller => <b key={traveller.id}>{traveller.fullName}</b>)}</div></div>}<RequestProgress status={request.status as Status} /><CustomerConversationHistory request={request} /><QuotationCard request={request} /></article>)}</div>}
  </AccountShell>;
}
