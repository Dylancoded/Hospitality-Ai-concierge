import DashboardLayout, { type DashboardNavigationItem } from "@/components/DashboardLayout";
import { btdFunctionsApi, type BriefStatus, type UpdateBriefApiInput } from "@/lib/firebaseFunctions";
import { firebaseAuth } from "@/lib/firebaseAuth";
import { useAuth } from "@/_core/hooks/useAuth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, ClipboardList, FileText, Loader2, MessageSquareText, Send, ShieldCheck, UsersRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

const serviceLabels: Record<string, string> = {
  travel: "Travel & experiences",
  conference: "Conference planning",
  event: "Event planning",
  accommodation: "Accommodation",
  transport: "Transport",
  consulting: "Consulting",
  catering: "Catering",
};

const statusLabels: Record<BriefStatus, string> = {
  new: "New",
  under_review: "Under review",
  contacted: "Contacted",
  negotiating: "Negotiating",
  quotation_sent: "Quotation sent",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
} as const;

const navigationItems: DashboardNavigationItem[] = [
  { icon: ClipboardList, label: "Concierge requests", path: "/admin" },
  { icon: Send, label: "Open concierge", path: "/ai-concierge" },
];

function displayDate(timestamp: number) {
  return new Intl.DateTimeFormat("en-KE", { dateStyle: "medium", timeStyle: "short" }).format(new Date(timestamp));
}

function serviceName(value: string) {
  return serviceLabels[value] ?? value.charAt(0).toUpperCase() + value.slice(1);
}

function emptyQuotation() {
  return { title: "", summary: "", amount: "", currency: "KES", validUntil: "", includedItems: "", notes: "" };
}

export default function ConciergeDashboard() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const requests = useQuery({
    queryKey: ["admin", "concierge-briefs"],
    queryFn: () => btdFunctionsApi.listBriefs({ limit: 100 }),
    enabled: isAuthenticated,
    refetchInterval: 30_000,
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(
    () => requests.data?.briefs.find(request => request.id === selectedId) ?? requests.data?.briefs[0] ?? null,
    [requests.data, selectedId]
  );
  const [notes, setNotes] = useState("");
  const [quotation, setQuotation] = useState(emptyQuotation);

  useEffect(() => {
    if (selected) {
      setNotes(selected.teamNotes);
      setQuotation({
        title: selected.quotation?.title ?? "",
        summary: selected.quotation?.summary ?? "",
        amount: selected.quotation?.amount ?? "",
        currency: selected.quotation?.currency ?? "KES",
        validUntil: selected.quotation?.validUntil ?? "",
        includedItems: selected.quotation?.includedItems.join("\n") ?? "",
        notes: selected.quotation?.notes ?? "",
      });
    }
  }, [selected]);

  const updateRequest = useMutation({
    mutationFn: (input: UpdateBriefApiInput) => btdFunctionsApi.updateBrief(input),
    onSuccess: async (result, input) => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "concierge-briefs"] });
      if (input.quotation && !result.emailQueued) {
        toast.error("The brief was saved, but the quotation email could not be queued.");
        return;
      }
      toast.success(input.quotation ? "Quotation saved and queued for delivery." : "Request update saved.");
    },
    onError: error => {
      console.error("[Admin concierge] Request update failed", error);
      toast.error("The request update could not be saved. Please try again.");
    },
  });

  const claimManagerAccess = useMutation({
    mutationFn: () => btdFunctionsApi.claimManagerAccess(),
    onSuccess: async result => {
      if (result.refreshTokenRequired && firebaseAuth.currentUser) {
        await firebaseAuth.currentUser.getIdToken(true);
      }
      await queryClient.invalidateQueries({ queryKey: ["admin", "concierge-briefs"] });
      toast.success("Manager access activated.");
    },
    onError: error => {
      console.error("[Admin concierge] Manager access activation failed", error);
      toast.error("Manager access could not be activated.", {
        description: error instanceof Error ? error.message : "Check the configured BTD manager account and try again.",
      });
    },
  });

  const serializedQuotation = () => {
    const title = quotation.title.trim();
    if (!title) return null;
    return {
      title,
      summary: quotation.summary.trim(),
      amount: quotation.amount.trim(),
      currency: quotation.currency.trim() || "KES",
      validUntil: quotation.validUntil.trim(),
      includedItems: quotation.includedItems.split("\n").map(item => item.trim()).filter(Boolean),
      notes: quotation.notes.trim(),
    };
  };

  const saveSelected = (status = selected?.status) => {
    if (!selected || !status) return;
    updateRequest.mutate({
      briefId: selected.id,
      expectedVersion: selected.version ?? 1,
      status,
      teamNotes: notes,
      quotation: serializedQuotation(),
    });
  };

  return (
    <DashboardLayout navigationItems={navigationItems} title="BTD Admin">
      <div className="concierge-dashboard">
        <div className="dashboard-hero">
          <div><p className="eyebrow eyebrow-magenta">BTD internal workspace</p><h1>Concierge inbox</h1><p>Every concierge brief is saved for the BTD team. Review the customer’s requirements, follow the conversation, and manage the quotation handover.</p></div>
          <div className="dashboard-stat"><span>{requests.data?.briefs.filter(request => request.status === "new").length ?? 0}</span><small>New briefs</small></div>
        </div>

        {requests.isLoading ? (
          <div className="dashboard-loading"><Loader2 className="animate-spin" /> Loading concierge requests…</div>
        ) : requests.error ? (
          <div className="dashboard-no-access"><UsersRound size={34} /><h2>Team access is required.</h2><p>Sign in with an active BTD manager or staff account to review concierge briefs. The configured first manager can activate access below.</p><button className="button button-magenta" type="button" disabled={claimManagerAccess.isPending} onClick={() => claimManagerAccess.mutate()}><ShieldCheck size={18} />{claimManagerAccess.isPending ? "Activating access…" : "Activate first manager account"}</button></div>
        ) : !requests.data?.briefs.length ? (
          <div className="dashboard-empty"><MessageSquareText size={36} /><h2>No briefs yet.</h2><p>New concierge briefs will appear here as soon as a visitor submits a request.</p></div>
        ) : (
          <div className="dashboard-request-grid">
            <div className="request-list" aria-label="Concierge request list">
              {requests.data.briefs.map(request => (
                <button className={selected?.id === request.id ? "is-selected" : ""} key={request.id} type="button" onClick={() => setSelectedId(request.id)}>
                  <span className={`status-dot status-${request.status}`} />
                  <div><strong>{request.customer.name}</strong><span>{request.intake.destination || statusLabels[request.status]}</span></div>
                  <time>{displayDate(request.submittedAt)}</time>
                </button>
              ))}
            </div>

            {selected && (
              <article className="request-detail">
                <div className="request-detail-top"><div><p className="eyebrow eyebrow-magenta">{statusLabels[selected.status]} · Ref {selected.id}</p><h2>{selected.intake.destination || serviceName(selected.intake.serviceType)}</h2><p>{selected.customer.name} · {selected.customer.email} · {selected.customer.phone}</p></div><CheckCircle2 size={28} /></div>
                <div className="request-facts">
                  <div><span>Dates</span><strong>{selected.intake.travelDates || "To be confirmed"}</strong></div>
                  <div><span>Group</span><strong>{selected.intake.groupDetails || "To be confirmed"}</strong></div>
                  <div><span>Budget</span><strong>{selected.intake.budget || "To be discussed"}</strong></div>
                  <div><span>Service</span><strong>{serviceName(selected.intake.serviceType)}</strong></div>
                </div>
                <div className="request-requirements"><h3>Requirements</h3><p>{[selected.intake.accommodation, selected.intake.activities, selected.intake.transport, selected.intake.venueRequirements, selected.intake.specialRequirements, selected.additionalComments].filter(Boolean).join(" · ") || "No additional requirements captured yet."}</p></div>
                <div className="request-quotation-editor">
                  <div className="request-editor-heading"><FileText size={20} /><div><p className="eyebrow eyebrow-magenta">Customer account</p><h3>Quotation details</h3></div></div>
                  <p className="request-editor-help">Add a verified quotation here. It will appear in the customer account when saved; leave the title empty to remove the current quotation.</p>
                  <label>Quotation title<input value={quotation.title} onChange={event => setQuotation({ ...quotation, title: event.target.value })} placeholder="e.g. Naivasha weekend escape" /></label>
                  <label>Summary<textarea value={quotation.summary} onChange={event => setQuotation({ ...quotation, summary: event.target.value })} placeholder="A clear overview of what the quotation covers" /></label>
                  <div className="request-quotation-grid"><label>Total guide<input value={quotation.amount} onChange={event => setQuotation({ ...quotation, amount: event.target.value })} placeholder="e.g. KSh 84,000" /></label><label>Currency<input value={quotation.currency} onChange={event => setQuotation({ ...quotation, currency: event.target.value })} placeholder="KES" /></label><label>Valid until<input value={quotation.validUntil} onChange={event => setQuotation({ ...quotation, validUntil: event.target.value })} placeholder="e.g. 30 September 2026" /></label></div>
                  <label>Included items<textarea value={quotation.includedItems} onChange={event => setQuotation({ ...quotation, includedItems: event.target.value })} placeholder="One included item per line" /></label>
                  <label>Customer note<textarea value={quotation.notes} onChange={event => setQuotation({ ...quotation, notes: event.target.value })} placeholder="Optional note shown with the quotation" /></label>
                </div>
                <div className="request-team-actions">
                  <label>Status<select value={selected.status} onChange={event => saveSelected(event.target.value as keyof typeof statusLabels)}>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
                  <label>Team notes<textarea value={notes} onChange={event => setNotes(event.target.value)} placeholder="Availability checks, supplier notes, next customer action…" /></label>
                  <button className="button button-magenta" disabled={updateRequest.isPending} type="button" onClick={() => saveSelected()}>{updateRequest.isPending ? "Saving…" : "Save team update"}</button>
                </div>
                <details className="request-conversation"><summary>View concierge conversation</summary><div>{selected.conversation.map((message, index) => <p className={message.role} key={`${message.role}-${index}`}><strong>{message.role === "user" ? "Visitor" : "BTD Concierge"}</strong>{message.content}</p>)}</div></details>
              </article>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
