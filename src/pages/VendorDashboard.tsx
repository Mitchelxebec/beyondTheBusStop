import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  BottomNavBar,
  Toast,
  VENDOR_NAV_ITEMS,
} from "../components";
import { useAuth } from "../contexts/AuthContext";
import { getProfile } from "../services/auth";
import { useBusinessAnalytics } from "../hooks/useAnalytics";
import { useSafeTimeout, useSubscriptionStatus } from "../hooks/useSubscription";

// ─── Exact Figma Icons ─────────────────────────────────────────────────────────

const ArrowLeftIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);

const EyeTealIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10A58A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const TrendingUpGreenIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#10A58A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

const TrendingDownRedIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#B42318" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
    <polyline points="17 18 23 18 23 12" />
  </svg>
);

const StarGoldIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="#0D8A74" stroke="#0D8A74" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

const MessageSquareIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const StorefrontFilledIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const RocketTealIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10A58A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
    <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
  </svg>
);

const BanknoteIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="6" width="20" height="12" rx="2" />
    <circle cx="12" cy="12" r="2" />
    <path d="M6 12h.01M18 12h.01" />
  </svg>
);

const AnalyticsLineChartIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </svg>
);

const RefreshCycleIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M23 4v6h-6" />
    <path d="M1 20v-6h6" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
);

const CookingPotIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#504538" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12h20" />
    <path d="M20 12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-6" />
    <path d="M4 8l1.5-3.5A2 2 0 0 1 7.34 3h9.32a2 2 0 0 1 1.84 1.5L20 8" />
  </svg>
);



// ─── Component ─────────────────────────────────────────────────────────────────

const VendorDashboard = () => {
  const navigate = useNavigate();
  const { session } = useAuth();

  // ── Backend Cross-Reference: Wire live authenticated profile data ────────────
  // Backend file: BTBS-BACKEND/src/controllers/auth.controller.js (lines 227-233)
  // Backend endpoint: GET /api/auth/profile -> returns { success: true, data: req.user }
  const { data: profileData } = useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
    enabled: !!session?.token,
  });

  // ── Live Vendor Business Analytics (GET /api/analytics/business?period=7) ───
  const { data: analytics } = useBusinessAnalytics(7);

  // Dynamic businessName & category from backend User model (BTBS-BACKEND/src/models/user.model.js)
  const businessName =
    profileData?.data?.businessName ||
    session?.user?.businessName ||
    session?.user?.fullName ||
    (session?.user?.email ? session.user.email.split("@")[0] : "Your Business");

  const businessCategory =
    profileData?.data?.category ||
    session?.user?.category ||
    "business";

  const greetingTime = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning,";
    if (h < 17) return "Good afternoon,";
    return "Good evening,";
  })();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const scheduleToastClear = useSafeTimeout();

  const showToast = (msg: string) => {
    setToastMessage(msg);
    scheduleToastClear(() => setToastMessage(null), 3500);
  };

  // ── Live subscription status — GET /api/subscription/status ───────────────
  const { status: subStatus, isActive: hasActivePlan, isLoading: subLoading } =
    useSubscriptionStatus();

  const subBadge =
    subStatus === "active"
      ? { label: "PRO ACTIVE", cls: "bg-brand-100 text-brand-700", dot: "bg-brand-500" }
      : subStatus === "trial"
      ? { label: "TRIAL", cls: "bg-brand-50 text-brand-700", dot: "bg-brand-600" }
      : subStatus === "expired"
      ? { label: "EXPIRED", cls: "bg-danger-50 text-danger", dot: "bg-danger" }
      : subLoading
      ? null
      : { label: "FREE", cls: "bg-line text-ink-soft", dot: "bg-ink-faint" };

  const viewsChange = analytics?.viewsChange ?? 0;

  // ─── Premium Actions (gated on real subscription status) ───────────────────
  const handlePremiumAction = (featureName: "Boost Listing" | "Payments" | "Renew") => {
    if (subLoading) return;
    if (!hasActivePlan) {
      showToast(`${featureName} is a premium feature.`);
      navigate("/vendor/upgrade");
      return;
    }
    if (featureName === "Boost Listing") {
      // No boost endpoint/page exists yet — don't send paying users to the upgrade page.
      showToast("Boost Listing is coming soon for Pro Business accounts.");
      return;
    }
    // Payments & Renew are handled from Subscription Management.
    navigate("/vendor/subscription");
  };

  return (
    <div className="flex flex-col min-h-dvh bg-surface">
      {/* ── Navbar ───────────────────────────────────────────────────── */}
      <BottomNavBar items={VENDOR_NAV_ITEMS} />

      {/* ── Main Container (Fully responsive: mobile 375px, tablet sm/md, desktop lg/xl) ── */}
      <main
        id="vendor-home-main"
        className="flex-1 w-full mx-auto pt-16"
        style={{ maxWidth: "min(100%, 68rem)" }}
        aria-label="Business Portal Content"
      >
        <div className="flex flex-col gap-5 sm:gap-6 px-4 sm:px-6 pt-4 sm:pt-6 pb-16">

          {/* ── 1. Header Navigation Bar (Figma Title Bar) ─────────────── */}
          <div className="flex items-center gap-3 py-1">
            <button
              onClick={() => navigate(-1)}
              className="p-1.5 -ml-1.5 rounded-lg text-ink hover:bg-black/5 active:scale-95 transition-all"
              aria-label="Go back"
            >
              <ArrowLeftIcon />
            </button>
            <h1 className="text-base sm:text-lg font-bold text-ink m-0">
              Business Portal
            </h1>
          </div>

          {/* ── 2. Greeting & Store Avatar (Figma Hero) ───────────────── */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex flex-col min-w-0 pr-2">
              <span className="text-xs sm:text-sm text-ink-muted font-normal">
                {greetingTime}
              </span>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-ink m-0 tracking-tight truncate">
                {businessName}
              </h2>
              {businessCategory && (
                <span className="text-[11px] text-ink-muted capitalize font-medium">
                  {businessCategory}
                </span>
              )}
            </div>

            {/* Circular Store Avatar with Green Online Dot */}
            <div className="relative shrink-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-line border border-black/5 shadow-xs flex items-center justify-center">
                <CookingPotIcon />
              </div>
              <span
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-brand-500 border-2 border-white absolute bottom-0 right-0"
                title="Active Storefront"
              />
            </div>
          </div>

          {/* ── 3. Top Metrics Cards Grid (Live GET /api/analytics/business) ──── */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {/* Total Views Card */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-black/5 shadow-xs flex flex-col justify-between hover:shadow-sm transition-shadow">
              <div className="flex items-center gap-1.5">
                <EyeTealIcon />
                <span className="text-[10px] sm:text-xs font-bold text-ink-soft">
                  TOTAL VIEWS
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
                  {(analytics?.totalViews ?? 0).toLocaleString()}
                </span>
                <div
                  className={`flex items-center gap-1 text-[11px] sm:text-xs font-semibold mt-0.5 ${
                    viewsChange < 0 ? "text-danger" : viewsChange > 0 ? "text-brand-500" : "text-ink-muted"
                  }`}
                >
                  {viewsChange > 0 && <TrendingUpGreenIcon />}
                  {viewsChange < 0 && <TrendingDownRedIcon />}
                  <span>
                    {viewsChange > 0 ? "+" : ""}{viewsChange}% this week
                  </span>
                </div>
              </div>
            </div>

            {/* Listing Rating Card */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-black/5 shadow-xs flex flex-col justify-between hover:shadow-sm transition-shadow">
              <div className="flex items-center gap-1.5">
                <StarGoldIcon />
                <span className="text-[10px] sm:text-xs font-bold text-ink-soft">
                  LISTING RATING
                </span>
              </div>
              <div className="mt-3">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
                    {analytics?.averageRating ? analytics.averageRating.toFixed(1) : "0.0"}
                  </span>
                  <span className="text-xs sm:text-sm text-ink-muted font-normal">/ 5.0</span>
                </div>
                <div className="flex items-center gap-1 text-[11px] sm:text-xs text-ink-muted font-normal mt-0.5">
                  <MessageSquareIcon />
                  <span>From {analytics?.totalReviews ?? 0} reviews</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── 4. Quick Actions Section (Figma: Exact 2-Row Layout & Colors) ── */}
          <section className="flex flex-col gap-3">
            <h3 className="text-sm sm:text-base font-bold text-ink m-0">
              Quick Actions
            </h3>

            {/* Row 1: Two Large Prominent Feature Cards */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {/* Create Listing (Brand Gold/Yellow Card — Free & Unlocked) */}
              <button
                id="create-listing-btn"
                type="button"
                onClick={() => navigate("/vendor/create-listing")}
                className="bg-brand-600 hover:bg-brand-800 active:scale-[0.98] rounded-2xl p-4 sm:p-5 flex flex-col justify-between h-28 sm:h-34 text-left shadow-xs transition-all cursor-pointer group"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-black/10 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <StorefrontFilledIcon />
                </div>
                <span className="text-sm sm:text-base font-bold text-ink tracking-tight">
                  Create Listing
                </span>
              </button>

              {/* Boost Listing (Deep Dark Teal Gradient Card — Rocket Icon) */}
              <button
                id="boost-listing-btn"
                type="button"
                onClick={() => handlePremiumAction("Boost Listing")}
                className="relative overflow-hidden bg-linear-to-br from-brand-900 via-brand-900 to-brand-900 hover:brightness-110 active:scale-[0.98] rounded-2xl p-4 sm:p-5 flex flex-col justify-between h-28 sm:h-34 text-left shadow-xs transition-all cursor-pointer group"
              >
                {/* Subtle soft glowing accent */}
                <div className="absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-brand-500/20 blur-xl pointer-events-none" />

                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <RocketTealIcon />
                </div>
                <span className="text-sm sm:text-base font-bold text-brand-500 tracking-tight">
                  Boost Listing
                </span>
              </button>
            </div>

            {/* Row 2: Three Equal Action Buttons (Payments, Analytics, Renew) */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
              {/* Payments */}
              <button
                id="payments-btn"
                type="button"
                onClick={() => handlePremiumAction("Payments")}
                className="bg-line hover:bg-line active:scale-[0.98] rounded-2xl py-3.5 sm:py-4 px-2 flex flex-col items-center justify-center gap-1.5 sm:gap-2 text-center transition-colors cursor-pointer"
              >
                <BanknoteIcon />
                <span className="text-xs sm:text-sm font-semibold text-ink">
                  Payments
                </span>
              </button>

              {/* Analytics */}
              <button
                id="analytics-btn"
                type="button"
                onClick={() => navigate("/vendor/analytics")}
                className="bg-line hover:bg-line active:scale-[0.98] rounded-2xl py-3.5 sm:py-4 px-2 flex flex-col items-center justify-center gap-1.5 sm:gap-2 text-center transition-colors cursor-pointer"
              >
                <AnalyticsLineChartIcon />
                <span className="text-xs sm:text-sm font-semibold text-ink">
                  Analytics
                </span>
              </button>

              {/* Renew */}
              <button
                id="renew-btn"
                type="button"
                onClick={() => handlePremiumAction("Renew")}
                className="bg-line hover:bg-line active:scale-[0.98] rounded-2xl py-3.5 sm:py-4 px-2 flex flex-col items-center justify-center gap-1.5 sm:gap-2 text-center transition-colors cursor-pointer"
              >
                <RefreshCycleIcon />
                <span className="text-xs sm:text-sm font-semibold text-ink">
                  Renew
                </span>
              </button>
            </div>
          </section>

          {/* ── 5. Performance Snapshot (Live Commuter Reach & Engagement) ──── */}
          <section className="bg-line/65 rounded-3xl p-4 sm:p-5 border border-black/5 flex flex-col gap-4 shadow-xs mt-1">
            {/* Header: Title + ACTIVE Pill Badge */}
            <div className="flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-bold text-ink m-0">
                Performance Snapshot
              </h3>
              {subBadge && (
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${subBadge.cls}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${subBadge.dot}`} />
                  {subBadge.label}
                </span>
              )}
            </div>

            {/* Subtext */}
            <p className="text-xs sm:text-sm text-ink-muted m-0 -mt-2 leading-relaxed">
              Commuter reach and visibility for {businessName} across transit hubs.
            </p>

            {/* Real Metric 1: Top Commuter Reach Areas */}
            <div className="flex flex-col gap-2 pt-1">
              <span className="text-xs font-semibold text-ink">Top Commuter Locations</span>
              {analytics?.commuterReach && analytics.commuterReach.length > 0 ? (
                analytics.commuterReach.slice(0, 3).map((item, idx) => {
                  const maxVal = Math.max(...analytics.commuterReach.map((r) => r.views), 1);
                  const pct = Math.round((item.views / maxVal) * 100);
                  return (
                    <div key={idx} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="font-semibold text-ink">{item.location}</span>
                        <span className="font-bold text-brand-500">{item.views} views</span>
                      </div>
                      <div className="w-full bg-line h-2 sm:h-2.5 rounded-full overflow-hidden">
                        <div
                          className="bg-brand-500 h-full rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(pct, 5)}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="bg-white/60 rounded-xl p-3 text-center">
                  <p className="text-xs text-ink-muted m-0">No commuter area views recorded yet this week.</p>
                </div>
              )}
            </div>

            {/* Real Metric 2: 7-Day Peak Activity Day */}
            {analytics?.listingViews && analytics.listingViews.length > 0 && (
              <div className="flex flex-col gap-1.5 pt-1">
                {(() => {
                  const peak = [...analytics.listingViews].sort((a, b) => b.views - a.views)[0];
                  const total = analytics.totalViews || 1;
                  const pct = Math.min(100, Math.round(((peak?.views || 0) / total) * 100));
                  return (
                    <>
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="font-semibold text-ink">Peak Engagement Day</span>
                        <span className="font-bold text-brand-600">
                          {peak?.day || "N/A"} ({peak?.views || 0} views)
                        </span>
                      </div>
                      <div className="w-full bg-line h-2 sm:h-2.5 rounded-full overflow-hidden">
                        <div
                          className="bg-brand-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(pct, 5)}%` }}
                        />
                      </div>
                      <span className="text-[10px] sm:text-xs text-ink-muted">Based on 7-day activity</span>
                    </>
                  );
                })()}
              </div>
            )}

            {/* ── LEGACY SPEC (PRESERVED): Click-through Rate & Conversion ─────────────
                Preserved for reference. Backend currently does not track click/conversion funnels.
            <div className="flex flex-col gap-1.5 pt-1">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-semibold text-ink">Click-through Rate</span>
                <span className="font-bold text-brand-500">8.4%</span>
              </div>
              <div className="w-full bg-line h-2 sm:h-2.5 rounded-full overflow-hidden">
                <div className="bg-brand-500 h-full rounded-full transition-all duration-500" style={{ width: "65%" }} />
              </div>
              <span className="text-[10px] sm:text-xs text-ink-muted">Market Avg: 5.2%</span>
            </div>

            <div className="flex flex-col gap-1.5 pt-1">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-semibold text-ink">Conversion to Directions</span>
                <span className="font-bold text-brand-600">12.1%</span>
              </div>
              <div className="w-full bg-line h-2 sm:h-2.5 rounded-full overflow-hidden">
                <div className="bg-brand-600 h-full rounded-full transition-all duration-500" style={{ width: "80%" }} />
              </div>
              <span className="text-[10px] sm:text-xs text-ink-muted">Market Avg: 9.8%</span>
            </div>
            ────────────────────────────────────────────────────────────────────────── */}
          </section>

        </div>
      </main>

      {/* ── Toast Notification ───────────────────────────────────────── */}
      <Toast message={toastMessage} />
    </div>
  );
};

export default VendorDashboard;
