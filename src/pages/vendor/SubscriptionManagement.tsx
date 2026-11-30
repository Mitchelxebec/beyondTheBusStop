import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CreditCard,
  RefreshCw,
  XCircle,
  Sparkles,
  HelpCircle,
  ChevronRight,
  BadgeCheck,
  Clock,
  AlertTriangle,
  Phone,
  Mail,
} from "lucide-react";
import { BottomNavBar, VENDOR_NAV_ITEMS } from "../../components";
import {
  SUPPORT_TEL_HREF,
  SUPPORT_PHONE_DISPLAY,
  SUPPORT_MAILTO_HREF,
  SUPPORT_EMAIL,
} from "../../lib/support";
import { useSubscriptionStatus } from "../../hooks/useSubscription";
import { PLAN_PRICES } from "../../services/payment";

// ─── Backend contract ──────────────────────────────────────────────────────────
// GET  /api/subscription/status
// Response: { success, subscription: { status, isPremium, expiresAt, daysRemaining } }

/** Preferred support contact: phone if configured, else email, else null. */
const SUPPORT_CONTACT = SUPPORT_TEL_HREF
  ? { href: SUPPORT_TEL_HREF, label: SUPPORT_PHONE_DISPLAY, kind: "phone" as const }
  : SUPPORT_MAILTO_HREF
  ? { href: SUPPORT_MAILTO_HREF, label: SUPPORT_EMAIL, kind: "email" as const }
  : null;

// ─── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ─── Status badge ──────────────────────────────────────────────────────────────

type SubscriptionStatus = "trial" | "active" | "expired";

const StatusBadge = ({ status }: { status: SubscriptionStatus }) => {
  const map: Record<SubscriptionStatus, { label: string; bg: string; text: string; border: string; dot: string }> = {
    trial:   { label: "Trial",   bg: "bg-brand-50", text: "text-brand-700", border: "border-brand-600/40", dot: "bg-brand-600" },
    active:  { label: "Active",  bg: "bg-brand-50", text: "text-brand-700", border: "border-brand-500/40", dot: "bg-brand-500" },
    expired: { label: "Expired", bg: "bg-danger-50", text: "text-danger", border: "border-danger/30", dot: "bg-danger"  },
  };
  const s = map[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${s.bg} ${s.text} ${s.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot} ${status === "trial" ? "animate-pulse" : ""}`} />
      {s.label}
    </span>
  );
};

// ─── Cancel confirm modal ──────────────────────────────────────────────────────

const CancelModal = ({
  onDismiss,
}: {
  onDismiss: () => void;
}) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-labelledby="cancel-modal-title"
    className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
    onClick={onDismiss}
  >
    <div
      className="bg-white rounded-2xl p-6 w-full max-w-sm flex flex-col gap-4 shadow-xl"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-danger-50 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5 text-danger" />
        </div>
        <div>
          <h3 id="cancel-modal-title" className="text-sm font-bold text-ink m-0">
            Cancel Subscription?
          </h3>
          <p className="text-xs text-ink-muted mt-1 leading-relaxed">
            Online automated cancellation is in development. To cancel your subscription, please contact our support team
            {SUPPORT_CONTACT ? ` at ${SUPPORT_CONTACT.label}` : ""}.
          </p>
        </div>
      </div>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onDismiss}
          className="flex-1 py-2.5 rounded-xl bg-surface text-ink text-sm font-semibold hover:bg-neutral-200 transition-colors"
        >
          Keep Plan
        </button>
        {SUPPORT_CONTACT && (
          <a
            href={SUPPORT_CONTACT.href}
            onClick={onDismiss}
            className="flex-1 py-2.5 rounded-xl bg-danger text-white text-sm font-bold hover:bg-danger transition-colors flex items-center justify-center gap-1.5 text-center"
          >
            {SUPPORT_CONTACT.kind === "phone" ? <Phone className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
            {SUPPORT_CONTACT.kind === "phone" ? "Call to Cancel" : "Email to Cancel"}
          </a>
        )}
      </div>
    </div>
  </div>
);

// ─── Page ──────────────────────────────────────────────────────────────────────

/**
 * SubscriptionManagement — /vendor/subscription
 *
 * Live data: GET /api/business/subscription
 * Cancel:    DELETE /api/business/subscription
 * Upgrade:   → /vendor/upgrade  (Paystack checkout)
 * Trial:     → /vendor/subscription/trial
 */
const SubscriptionManagement = () => {
  const navigate = useNavigate();
  const [showCancel, setShowCancel] = useState(false);

  // ── GET /api/subscription/status ────────────────────────────────────────
  const { data, isLoading, isError, refetch } = useSubscriptionStatus();

  const sub = data?.subscription ?? null;

  // ─── Loading ───────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex flex-col min-h-dvh bg-surface">
        <BottomNavBar items={VENDOR_NAV_ITEMS} />
        <main className="flex-1 flex items-center justify-center pt-16">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-3 border-brand-700/20 border-t-brand-700 rounded-full animate-spin" />
            <p className="text-xs text-ink-muted font-medium">Loading subscription…</p>
          </div>
        </main>
      </div>
    );
  }

  // ─── Error ─────────────────────────────────────────────────────────────────
  if (isError) {
    return (
      <div className="flex flex-col min-h-dvh bg-surface">
        <BottomNavBar items={VENDOR_NAV_ITEMS} />
        <main className="flex-1 flex items-center justify-center pt-16 px-4">
          <div className="flex flex-col items-center gap-4 text-center max-w-xs">
            <div className="w-12 h-12 rounded-2xl bg-danger-50 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-danger" />
            </div>
            <p className="text-sm font-semibold text-ink">Could not load subscription</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-ink text-white text-xs font-semibold hover:bg-black transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Try Again
            </button>
          </div>
        </main>
      </div>
    );
  }

  // ─── No active subscription ────────────────────────────────────────────────
  if (!sub || sub.status === "expired") {
    return (
      <div className="flex flex-col min-h-dvh bg-surface">
        <BottomNavBar items={VENDOR_NAV_ITEMS} />
        <main
          className="flex-1 w-full mx-auto pt-16"
          style={{ maxWidth: "min(100%, 68rem)" }}
        >
          <div className="flex flex-col gap-5 px-4 sm:px-6 pt-4 pb-20">
            <div className="flex items-center gap-3 py-1">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="p-1.5 -ml-1.5 rounded-lg text-ink hover:bg-black/5 active:scale-95 transition-all"
                aria-label="Go back"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-base font-bold text-ink m-0">Subscription</h1>
            </div>

            <section className="bg-white rounded-2xl p-6 border border-black/5 flex flex-col items-center gap-4 text-center shadow-xs">
              <div className="w-14 h-14 rounded-2xl bg-surface flex items-center justify-center">
                <Sparkles className="w-7 h-7 text-brand-600" />
              </div>
              <div>
                <h2 className="text-base font-bold text-ink m-0">No Active Plan</h2>
                <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                  Upgrade to Pro Business to boost your listings, access analytics, and reach daily commuters.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate("/vendor/subscription/trial")}
                className="w-full py-3 rounded-xl bg-ink text-white text-sm font-bold hover:bg-black active:scale-[0.98] transition-all"
              >
                Get Pro Business — {PLAN_PRICES.monthly.label}
              </button>
              <button
                type="button"
                onClick={() => navigate("/vendor/upgrade")}
                className="text-xs text-brand-500 font-semibold hover:underline"
              >
                View all plans →
              </button>
            </section>
          </div>
        </main>
      </div>
    );
  }

  // ─── Active subscription ───────────────────────────────────────────────────
  // Backend returns: { status, isPremium, expiresAt, daysRemaining }
  const daysLeft = sub.daysRemaining ?? 0;

  return (
    <div className="flex flex-col min-h-dvh bg-surface">
      <BottomNavBar items={VENDOR_NAV_ITEMS} />

      <main
        className="flex-1 w-full mx-auto pt-16"
        style={{ maxWidth: "min(100%, 68rem)" }}
        aria-label="Subscription management"
      >
        <div className="flex flex-col gap-5 px-4 sm:px-6 pt-4 pb-20">

          {/* Header */}
          <div className="flex items-center gap-3 py-1">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="p-1.5 -ml-1.5 rounded-lg text-ink hover:bg-black/5 active:scale-95 transition-all"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-base font-bold text-ink m-0">Subscription Management</h1>
          </div>

          {/* Plan card */}
          <section
            aria-labelledby="sub-plan-heading"
            className="bg-brand-500 rounded-2xl p-5 flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-brand-700">
                  Current Plan
                </span>
                <h2
                  id="sub-plan-heading"
                  className="text-base font-bold text-white m-0"
                >
                  Pro Business
                </h2>
                <span className="text-xs text-brand-700 font-medium">
                  {sub.isPremium ? "Premium Active" : "Standard"}
                </span>
              </div>
              <StatusBadge status={sub.status} />
            </div>

            {/* Countdown */}
            {daysLeft > 0 && (
              <div className="flex items-center gap-2 bg-white/20 rounded-xl px-3 py-2.5">
                <Clock className="w-4 h-4 text-white shrink-0" />
                <span className="text-xs font-semibold text-white">
                  {daysLeft} day{daysLeft !== 1 ? "s" : ""} remaining
                  {sub.expiresAt ? ` — expires ${formatDate(sub.expiresAt)}` : ""}
                </span>
              </div>
            )}

            <div className="h-px bg-white/20" />

            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold text-brand-700">
                {sub.status === "trial" ? "Trial Ends" : "Subscription Expires"}
              </span>
              <span className="text-sm font-bold text-white">
                {formatDate(sub.expiresAt)}
              </span>
            </div>
          </section>

          {/* Payment method — not yet in backend response, show CTA */}
          <section
            aria-labelledby="payment-method-heading"
            className="bg-white rounded-2xl p-5 border border-black/5 shadow-xs flex flex-col gap-3"
          >
            <h3
              id="payment-method-heading"
              className="text-sm font-bold text-ink m-0"
            >
              Payment Method
            </h3>
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-surface border border-black/5">
              <div className="w-10 h-10 rounded-lg bg-ink flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col flex-1 min-w-0">
                <span className="text-sm font-bold text-ink">Paystack</span>
                <span className="text-xs text-ink-muted">Managed by Paystack</span>
              </div>
              {/* No update-card endpoint exists; route card changes via support
                  instead of starting a new charge. */}
              {SUPPORT_CONTACT && (
                <a
                  href={SUPPORT_CONTACT.href}
                  className="flex items-center gap-1 text-xs font-semibold text-brand-500 hover:underline"
                  aria-label="Contact support to change payment method"
                >
                  Contact support <ChevronRight className="w-3 h-3" />
                </a>
              )}
            </div>
          </section>

          {/* What's included */}
          <section className="bg-white rounded-2xl p-5 border border-black/5 shadow-xs flex flex-col gap-3">
            <h3 className="text-sm font-bold text-ink m-0">Plan Features</h3>
            <ul className="flex flex-col gap-2" role="list">
              {[
                "Create and promote business listings",
                "Reach commuters near busy transport routes",
                "Access listing performance insights",
                "Manage and renew promotions",
              ].map((feat) => (
                <li key={feat} className="flex items-center gap-2.5">
                  <BadgeCheck className="w-4 h-4 text-brand-500 shrink-0" />
                  <span className="text-xs text-ink-soft">{feat}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Actions */}
          <section className="flex flex-col gap-3" aria-label="Subscription actions">
            <button
              type="button"
              onClick={() => navigate("/vendor/upgrade")}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-ink text-white text-sm font-bold hover:bg-black active:scale-[0.98] transition-all shadow-sm"
            >
              <RefreshCw className="w-4 h-4" />
              Manage / Upgrade Plan
            </button>

            <button
                type="button"
                onClick={() => setShowCancel(true)}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl border-2 border-danger/30 bg-danger-50 text-danger text-sm font-bold hover:bg-danger/10 active:scale-[0.98] transition-all"
              >
                <XCircle className="w-4 h-4" />
                Cancel Subscription
              </button>
          </section>

          {/* Help */}
          <section className="bg-white rounded-2xl p-5 border border-black/5 shadow-xs flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5 text-ink-muted" />
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-sm font-semibold text-ink">Need help?</span>
              <span className="text-xs text-ink-muted">
                Our support team is available 24/7 for billing queries.
              </span>
            </div>
            {SUPPORT_CONTACT && (
              <a
                href={SUPPORT_CONTACT.href}
                className="shrink-0 text-xs font-bold text-brand-500 hover:underline flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-brand-500/10 hover:bg-brand-500/20 transition-colors"
                aria-label={`Contact support at ${SUPPORT_CONTACT.label}`}
              >
                {SUPPORT_CONTACT.kind === "phone" ? <Phone className="w-3.5 h-3.5" /> : <Mail className="w-3.5 h-3.5" />}
                {SUPPORT_CONTACT.kind === "phone" ? "Call Support" : "Email Support"}
              </a>
            )}
          </section>

        </div>
      </main>

      {/* Cancel confirm modal */}
      {showCancel && (
        <CancelModal
          onDismiss={() => setShowCancel(false)}
        />
      )}
    </div>
  );
};

export default SubscriptionManagement;
