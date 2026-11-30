import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowLeft, RefreshCw, Star } from "lucide-react";
import { BottomNavBar, Toast, VENDOR_NAV_ITEMS } from "../../components";
import { PLAN_PRICES } from "../../services/payment";
import {
  useSafeTimeout,
  useSubscriptionCheckout,
  useSubscriptionStatus,
} from "../../hooks/useSubscription";

// ─── Helpers ───────────────────────────────────────────────────────────────────

/** Returns `from` + n days as "Mon DD" e.g. "Aug 18" */
function addDays(from: Date, days: number): string {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** Returns `from` + 1 calendar month as "Mon DD". */
function addOneMonth(from: Date): string {
  const d = new Date(from);
  d.setMonth(d.getMonth() + 1);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const PLAN = "monthly" as const;
const PRICE_TODAY = PLAN_PRICES[PLAN].label.split(" / ")[0];

const FEATURES = [
  "Create and promote business listings",
  "Reach commuters near busy transport routes",
  "Access listing performance insights",
  "Manage and renew promotions",
];

// ─── Page ──────────────────────────────────────────────────────────────────────

/**
 * SubscriptionTrialOffer — /vendor/subscription/trial
 *
 * NOTE: there is no backend trial endpoint. POST /api/payments/initialize
 * charges the full monthly price immediately, so this page must not promise a
 * free trial. Copy states the amount charged today. A real "card now, charge
 * later" trial needs backend support (e.g. Paystack subscription with a
 * start_date or a ₦0/authorization-only charge).
 *
 * Flow: POST /api/payments/initialize → Paystack popup → GET /api/payments/verify/:reference
 */
const SubscriptionTrialOffer = () => {
  const navigate = useNavigate();
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const scheduleToastClear = useSafeTimeout();
  const scheduleNavigate = useSafeTimeout();
  const { status: subStatus } = useSubscriptionStatus();
  const alreadySubscribed = subStatus === "active";

  // Dates computed at render (not module load) so they stay correct.
  const today = new Date();
  const todayLabel = addDays(today, 0);
  const renewalLabel = addOneMonth(today);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    scheduleToastClear(() => setToastMsg(null), 4000);
  };

  const { startCheckout, retryVerify, isProcessing, isVerifying, verifyError, pendingReference } =
    useSubscriptionCheckout({
      onVerified: () => {
        showToast("Payment confirmed — Pro Business is now active.");
        scheduleNavigate(() => navigate("/vendor/subscription"), 2000);
      },
      onCancel: () => showToast("Payment cancelled. You have not been charged."),
      onError: (message) => showToast(message),
    });

  return (
    <div className="flex flex-col min-h-dvh bg-surface">
      <BottomNavBar items={VENDOR_NAV_ITEMS} />

      <main
        className="flex-1 w-full mx-auto pt-16"
        style={{ maxWidth: "min(100%, 68rem)" }}
        aria-label="Subscription trial offer"
      >
        <div className="flex flex-col gap-5 px-4 sm:px-6 pt-4 pb-28">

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
            <div>
              <span className="text-[10px] font-bold text-brand-300">
                Business Subscription
              </span>
              <h1 className="text-base font-bold text-ink m-0">Subscription Plans</h1>
            </div>
          </div>

          {/* Trial badge + hero copy */}
          <div className="flex flex-col items-center text-center gap-3 pt-2">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-brand-50 text-brand-700 text-xs font-bold border border-brand-600/40">
              <Star className="w-3.5 h-3.5 fill-brand-600 text-brand-600" />
              Pro Business · {PLAN_PRICES[PLAN].label}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-ink tracking-tight m-0">
              Elevate Your Business
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed max-w-xs m-0">
              Upgrade to the Pro Business plan and reach thousands of daily commuters across Lagos.
            </p>
          </div>

          {/* Subscription card */}
          <section
            aria-labelledby="trial-plan-heading"
            className="bg-white rounded-2xl border-t-4 border-brand-500 shadow-sm overflow-hidden"
          >
            {/* Plan name + price */}
            <div className="px-5 pt-5 pb-4 border-b border-neutral-100">
              <h3
                id="trial-plan-heading"
                className="text-sm font-bold text-ink m-0"
              >
                Pro Business Plan
              </h3>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-2xl font-black text-ink">
                  {PRICE_TODAY}
                </span>
                <span className="text-xs text-ink-muted">/ month, charged today</span>
              </div>
            </div>

            {/* Billing dates */}
            <div className="mx-5 my-4 bg-brand-500 rounded-xl px-4 py-3.5 flex flex-col gap-2.5">
              {[
                { label: "Charged Today", value: `${PRICE_TODAY} · ${todayLabel}` },
                { label: "Plan Starts",   value: `Today, ${todayLabel}` },
                { label: "Plan Ends",     value: `${renewalLabel} (approx.)` },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-xs text-brand-700 font-medium">{label}</span>
                  <span className="text-xs font-bold text-ink">{value}</span>
                </div>
              ))}
            </div>

            {/* What's included */}
            <div className="px-5 pb-5 flex flex-col gap-3">
              <span className="text-[10px] font-bold text-ink-muted">
                What's Included
              </span>
              <ul className="flex flex-col gap-2.5" role="list">
                {FEATURES.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-brand-500 flex items-center justify-center shrink-0 mt-0.5">
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                        <path d="M2 5l2.5 2.5L8 2.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <span className="text-xs text-ink-soft leading-relaxed">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Verification failure — payment may have gone through */}
          {verifyError && pendingReference && (
            <div
              role="alert"
              className="bg-danger-50 border border-danger/30 rounded-2xl p-4 flex flex-col gap-3"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-danger shrink-0 mt-0.5" />
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-bold text-danger">
                    We couldn't confirm your payment
                  </span>
                  <span className="text-[11px] text-ink-soft leading-relaxed">
                    {verifyError} If you were charged, tap retry — do not pay again.
                    Reference: <span className="font-mono">{pendingReference}</span>
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={retryVerify}
                disabled={isVerifying}
                className="self-start flex items-center gap-1.5 px-3 py-2 rounded-xl bg-ink text-white text-xs font-semibold hover:bg-black disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isVerifying ? "animate-spin" : ""}`} />
                {isVerifying ? "Verifying…" : "Retry verification"}
              </button>
            </div>
          )}

          {/* Disclaimer */}
          <p className="text-xs text-ink-faint text-center leading-relaxed px-2">
            You will be charged {PRICE_TODAY} today for one month of Pro Business.
            Payment is processed securely by Paystack. There is no free trial period.
          </p>

        </div>
      </main>

      {/* Sticky CTA */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-black/5 px-4 py-4 flex flex-col gap-2 z-30">
        <button
          type="button"
          onClick={() => {
            if (alreadySubscribed) {
              navigate("/vendor/subscription");
              return;
            }
            void startCheckout(PLAN);
          }}
          disabled={isProcessing || !!(verifyError && pendingReference)}
          className="w-full max-w-lg mx-auto flex items-center justify-center gap-2 py-3.5 rounded-xl bg-ink text-white text-sm font-bold hover:bg-black active:scale-[0.98] transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isVerifying
            ? "Confirming payment…"
            : isProcessing
            ? "Opening checkout…"
            : alreadySubscribed
            ? "You already have an active plan →"
            : `Pay ${PRICE_TODAY} & Activate →`}
        </button>
        <p className="text-[10px] text-center text-ink-faint">
          {PRICE_TODAY} is charged immediately when you complete checkout.
        </p>
      </div>

      <Toast message={toastMsg} />
    </div>
  );
};

export default SubscriptionTrialOffer;
