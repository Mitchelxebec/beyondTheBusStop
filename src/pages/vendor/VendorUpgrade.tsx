import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BottomNavBar, PrimaryButton, SecondaryButton, Toast, VENDOR_NAV_ITEMS } from "../../components";
import { useAuth } from "../../contexts/AuthContext";
import { PLAN_PRICES, type PlanKey } from "../../services/payment";
import {
  useSafeTimeout,
  useSubscriptionCheckout,
  useSubscriptionStatus,
} from "../../hooks/useSubscription";

// ─── Icons ──────────────────────────────────────────────────────────────────────

const CheckIcon = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <circle cx="10" cy="10" r="8" stroke="#0A6B5C" strokeWidth="1.6" fill="#D2F1E9" fillOpacity="0.2" />
    <path d="M6.5 10L9 12.5L13.5 7.5" stroke="#0A6B5C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ArrowLeftIcon = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M12.5 15L7.5 10L12.5 5" stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SparklesIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M10 2L11.8 7.2L17 9L11.8 10.8L10 16L8.2 10.8L3 9L8.2 7.2L10 2Z" fill="#0D8A74" />
  </svg>
);

const LockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <rect x="3.5" y="7" width="11" height="8.5" rx="2" stroke="#6B7280" strokeWidth="1.5" />
    <path d="M6 7V5C6 3.34 7.34 2 9 2C10.66 2 12 3.34 12 5V7" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

// ─── Plan definitions ──────────────────────────────────────────────────────────
// Maps directly to backend PLANS: weekly (₦1,500) | monthly (₦5,500)

const PLANS: { key: PlanKey; label: string; badge?: string }[] = [
  { key: "weekly",  label: "Weekly"  },
  { key: "monthly", label: "Monthly", badge: "Best Value" },
];

// ─── Component ──────────────────────────────────────────────────────────────────

/**
 * VendorUpgrade — /vendor/upgrade
 *
 * Plans match backend exactly:
 *   weekly  → ₦1,500  (POST /api/payments/initialize { plan: "weekly" })
 *   monthly → ₦5,500  (POST /api/payments/initialize { plan: "monthly" })
 *
 * After Paystack popup success:
 *   GET /api/payments/verify/:reference → activates business.isPremium
 */
const VendorUpgrade = () => {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<PlanKey>("monthly");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const scheduleToastClear = useSafeTimeout();
  const scheduleNavigate = useSafeTimeout();

  // ── Live subscription status — drives badge and CTA text ──────────────────
  const { status: subStatus, isLoading: subLoading } = useSubscriptionStatus();
  // A paid plan is already running — don't offer a second charge. (Trial users
  // may still pay to convert to a paid plan.)
  const hasActivePlan = subStatus === "active";

  // Badge config
  const statusBadge = subStatus === "active"
    ? { label: "Pro Business · Active", bg: "bg-brand-50", text: "text-brand-700", border: "border-brand-500/40" }
    : subStatus === "trial"
    ? { label: "Trial Active", bg: "bg-brand-50", text: "text-brand-700", border: "border-brand-600/40" }
    : subStatus === "expired"
    ? { label: "Expired", bg: "bg-danger-50", text: "text-danger", border: "border-danger/30" }
    : { label: "Free Tier", bg: "bg-brand-50", text: "text-brand-700", border: "border-brand-600/40" };

  const businessName =
    session?.user?.businessName ||
    session?.user?.fullName ||
    (session?.user?.email ? session.user.email.split("@")[0] : "Business Owner");

  const showToast = (msg: string) => {
    setToastMsg(msg);
    scheduleToastClear(() => setToastMsg(null), 4000);
  };

  const { startCheckout, retryVerify, isProcessing, isVerifying, verifyError, pendingReference } =
    useSubscriptionCheckout({
      onVerified: () => {
        showToast("Subscription activated! Boost Listing, Payments, and Analytics are now unlocked.");
        scheduleNavigate(() => navigate("/vendor/subscription"), 1800);
      },
      onCancel: () => showToast("Payment cancelled. Your plan was not changed."),
      onError: (message) => showToast(message),
    });

  return (
    <div className="flex flex-col min-h-dvh bg-surface">
      <BottomNavBar items={VENDOR_NAV_ITEMS} />

      <main
        id="vendor-upgrade-main"
        className="flex-1 w-full mx-auto pt-16"
        style={{ maxWidth: "min(100%, 68rem)" }}
        aria-label="Vendor Upgrade & Plans"
      >
        <div className="flex flex-col gap-6 px-4 sm:px-6 pt-6 pb-16">

          {/* Header */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/vendor/home")}
              className="w-9 h-9 rounded-xl bg-white border border-neutral-200 flex items-center justify-center hover:bg-neutral-50 transition-colors"
              aria-label="Go back to Business Portal"
            >
              <ArrowLeftIcon />
            </button>
            <div>
              <span className="text-[10px] font-bold text-brand-300">
                Business Subscription
              </span>
              <h1 className="text-xl font-bold text-ink m-0">Upgrade Business Portal</h1>
            </div>
          </div>

          {/* Account info */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-neutral-100 shadow-xs flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs text-ink-muted font-medium">Upgrading Plan For</span>
              <span className="text-sm sm:text-base font-bold text-ink">{businessName}</span>
              {session?.user?.email && (
                <span className="text-xs text-ink-muted">{session.user.email}</span>
              )}
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${statusBadge.bg} ${statusBadge.text} ${statusBadge.border}`}>
              {statusBadge.label}
            </span>
          </div>

          {/* Intro */}
          <div className="bg-white rounded-2xl p-5 border border-neutral-100 shadow-xs flex flex-col gap-2">
            <h2 className="text-base font-semibold text-ink m-0">
              Grow Your Business at High-Traffic Transit Stops
            </h2>
            <p className="text-xs text-ink-soft m-0 leading-relaxed">
              Unlock powerful tools to boost your listings to daily commuters, access traffic analytics, and manage automated billing.
            </p>
          </div>

          {/* Plan selector */}
          <div className="flex items-center justify-center gap-2 bg-surface p-1 rounded-xl max-w-xs mx-auto w-full">
            {PLANS.map(({ key, label, badge }) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedPlan(key)}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  selectedPlan === key
                    ? key === "monthly"
                      ? "bg-ink text-white shadow-xs"
                      : "bg-white text-ink shadow-xs"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <span>{label}</span>
                {badge && (
                  <span className="text-[9px] bg-brand-600 text-white px-1.5 py-0.5 rounded-full font-extrabold">
                    {badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Plans grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            {/* Free Starter / Current Plan */}
            <div className="bg-white rounded-2xl p-5 border border-neutral-200 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold text-ink-muted">
                  {subStatus === "active" || subStatus === "trial" ? "Your Current Plan" : "Free Starter"}
                </span>
                {subStatus === "active" || subStatus === "trial" ? (
                  <>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black text-brand-700">Pro Business</span>
                    </div>
                    <p className="text-xs text-ink-muted">
                      {subStatus === "trial" ? "Trial active — full features unlocked." : "All promotional & analytics tools active."}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black text-ink">₦0</span>
                      <span className="text-xs text-ink-muted">/ forever</span>
                    </div>
                    <p className="text-xs text-ink-muted">Standard organic business presence at transit stops.</p>
                  </>
                )}
                <div className="flex flex-col gap-2 mt-2 pt-3 border-t border-neutral-100">
                  <div className="flex items-center gap-2 text-xs text-ink">
                    <CheckIcon /><span>Create Listing (Free & Unlimited)</span>
                  </div>
                  <div className={`flex items-center gap-2 text-xs ${subStatus === "active" || subStatus === "trial" ? "text-brand-700 font-semibold" : "text-ink-muted"}`}>
                    {subStatus === "active" || subStatus === "trial" ? <CheckIcon /> : <LockIcon />}
                    <span className={subStatus === "active" || subStatus === "trial" ? "" : "line-through"}>Boost Listing</span>
                  </div>
                  <div className={`flex items-center gap-2 text-xs ${subStatus === "active" || subStatus === "trial" ? "text-brand-700 font-semibold" : "text-ink-muted"}`}>
                    {subStatus === "active" || subStatus === "trial" ? <CheckIcon /> : <LockIcon />}
                    <span className={subStatus === "active" || subStatus === "trial" ? "" : "line-through"}>Payments & Invoicing</span>
                  </div>
                  <div className={`flex items-center gap-2 text-xs ${subStatus === "active" || subStatus === "trial" ? "text-brand-700 font-semibold" : "text-ink-muted"}`}>
                    {subStatus === "active" || subStatus === "trial" ? <CheckIcon /> : <LockIcon />}
                    <span className={subStatus === "active" || subStatus === "trial" ? "" : "line-through"}>Traffic Analytics</span>
                  </div>
                </div>
              </div>
              <span className={`text-center text-xs font-bold py-2 rounded-xl ${
                subStatus === "active" || subStatus === "trial"
                  ? "bg-brand-50 text-brand-700"
                  : "bg-neutral-100 text-ink-muted"
              }`}>
                {subStatus === "active" ? "Active Plan ✓" : subStatus === "trial" ? "Trial Active ✓" : "Current Plan"}
              </span>
            </div>

            {/* Pro Business */}
            <div className="relative bg-linear-to-b from-brand-700/5 to-brand-100/15 rounded-2xl p-5 border-2 border-brand-700 flex flex-col justify-between gap-4 shadow-sm">
              <div className="absolute -top-3 right-4 bg-brand-700 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <SparklesIcon /> Recommended
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold text-brand-700">Pro Business</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-black text-ink">
                    {PLAN_PRICES[selectedPlan].label.split(" / ")[0]}
                  </span>
                  <span className="text-xs text-ink-soft">
                    / {PLAN_PRICES[selectedPlan].label.split(" / ")[1]}
                  </span>
                </div>
                <p className="text-xs text-ink-soft">Full access to all promotional & analytics power tools.</p>

                <div className="flex flex-col gap-2 mt-2 pt-3 border-t border-brand-700/20">
                  <div className="flex items-center gap-2 text-xs font-medium text-ink">
                    <CheckIcon /><span>Create Listing (Free & Always Unlocked)</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-brand-700">
                    <CheckIcon /><span>⚡ Boost Listing (3x Priority Placement)</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-brand-700">
                    <CheckIcon /><span>💳 Payments & Automated Invoicing</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-brand-700">
                    <CheckIcon /><span>📊 Full Commuter Traffic Analytics</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-brand-700">
                    <CheckIcon /><span>10 Monthly Free Boost Credits</span>
                  </div>
                </div>
              </div>

              {hasActivePlan ? (
                // Already subscribed — never offer a second charge from here.
                <PrimaryButton
                  id="confirm-upgrade-btn"
                  onClick={() => navigate("/vendor/subscription")}
                  width="full"
                >
                  Current Plan — Manage
                </PrimaryButton>
              ) : (
                <PrimaryButton
                  id="confirm-upgrade-btn"
                  onClick={() => void startCheckout(selectedPlan)}
                  disabled={isProcessing || subLoading || !!(verifyError && pendingReference)}
                  width="full"
                >
                  {isVerifying
                    ? "Confirming payment…"
                    : isProcessing
                    ? "Opening checkout…"
                    : `Pay ${PLAN_PRICES[selectedPlan].label.split(" / ")[0]}`}
                </PrimaryButton>
              )}
            </div>
          </div>

          {verifyError && pendingReference && (
            <div
              role="alert"
              className="bg-danger-50 border border-danger/30 rounded-2xl p-4 flex flex-col gap-3"
            >
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-danger">
                  We couldn't confirm your payment
                </span>
                <span className="text-[11px] text-ink-soft leading-relaxed">
                  {verifyError} If you were charged, tap retry — do not pay again.
                  Reference: <span className="font-mono">{pendingReference}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={retryVerify}
                disabled={isVerifying}
                className="self-start px-3 py-2 rounded-xl bg-ink text-white text-xs font-semibold hover:bg-black disabled:opacity-50"
              >
                {isVerifying ? "Verifying…" : "Retry verification"}
              </button>
            </div>
          )}

          <Toast message={toastMsg} />

          <div className="flex justify-center">
            <SecondaryButton onClick={() => navigate("/vendor/home")} width="auto">
              Return to Business Portal
            </SecondaryButton>
          </div>
        </div>
      </main>
    </div>
  );
};

export default VendorUpgrade;
