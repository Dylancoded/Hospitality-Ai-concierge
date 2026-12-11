import { ArrowUpRight, CheckCircle2, Sparkles } from "lucide-react";
import { Link } from "wouter";

export const CONCIERGE_TYPING_LABEL = "BTD is shaping the next question";
export const CONCIERGE_SUCCESS_LABEL = "Request received";
export const CONCIERGE_SUCCESS_HEADLINE = "Your request is safely with the BTD team.";

export function ConciergeTypingIndicator() {
  return (
    <div className="flex items-start gap-3" aria-live="polite">
      <div className="size-8 shrink-0 mt-1 rounded-full bg-primary/10 flex items-center justify-center ai-typing-avatar">
        <Sparkles className="size-4 text-primary" />
      </div>
      <div className="ai-typing-bubble" role="status">
        <span className="ai-typing-label">{CONCIERGE_TYPING_LABEL}</span>
        <span className="ai-typing-dots" aria-hidden="true"><i /><i /><i /></span>
      </div>
    </div>
  );
}

export function ConciergeSuccess({ reference }: { reference: string }) {
  return (
    <div className="concierge-success" role="status" aria-live="polite">
      <div className="concierge-success-mark"><CheckCircle2 size={34} /></div>
      <p className="eyebrow eyebrow-magenta">{CONCIERGE_SUCCESS_LABEL}</p>
      <h3>{CONCIERGE_SUCCESS_HEADLINE}</h3>
      <p>We will review availability, supplier options, and pricing before contacting you with a tailored quotation.</p>
      <code>Reference: {reference.slice(0, 8).toUpperCase()}</code>
      <Link href="/account" className="button button-magenta">Track this request <ArrowUpRight size={17} /></Link>
      <Link href="/tours" className="text-link">Continue exploring BTD Tours <ArrowUpRight size={17} /></Link>
    </div>
  );
}
