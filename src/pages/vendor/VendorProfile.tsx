import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Shield,
  Bell,
  HelpCircle,
  LogOut,
  ChevronRight,
  Store,
  CreditCard,
  BadgeCheck,
  LayoutDashboard,
  ArrowLeft,
  Star,
  Camera,
  Loader2,
} from "lucide-react";
import {
  BottomNavBar,
  Toast,
  VENDOR_NAV_ITEMS,
  HelpSupportModal,
  EditBusinessDetailsModal,
} from "../../components";
import { useAuth } from "../../contexts/AuthContext";
import { getProfile, uploadProfileAvatar } from "../../services/auth";
import type { ProfileResponse } from "../../types/auth";
import { getSubscriptionStatus } from "../../services/payment";
import { getMyListings } from "../../services/listings";
import { useBusinessAnalytics } from "../../hooks/useAnalytics";
import { useSafeTimeout } from "../../hooks/useSubscription";
import { IMAGE_ACCEPT_ATTR, validateImageFile } from "../../lib/imageValidation";


// ─── Figma-matched Section Label ──────────────────────────────────────────────

const SettingsGroupLabel = ({ children }: { children: React.ReactNode }) => (
  <span className="text-[10px] font-bold tracking-[0.12em] text-ink-muted px-1">
    {children}
  </span>
);

// ─── Menu Row ─────────────────────────────────────────────────────────────────

interface MenuRowProps {
  id: string;
  icon: React.ReactNode;
  iconBg?: string;
  title: string;
  subtitle: string;
  onClick: () => void;
  trailing?: React.ReactNode;
}

const MenuRow = ({ id, icon, iconBg = "bg-surface", title, subtitle, onClick, trailing }: MenuRowProps) => (
  <button
    type="button"
    id={id}
    onClick={onClick}
    className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-surface active:bg-surface transition-colors text-left group"
  >
    <div className="flex items-center gap-3.5">
      <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center text-ink-soft shrink-0 group-hover:text-ink transition-colors`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-semibold text-ink m-0">{title}</p>
        <p className="text-xs text-ink-muted m-0 mt-0.5">{subtitle}</p>
      </div>
    </div>
    <span className="text-ink-faint group-hover:text-ink-soft transition-colors shrink-0 ml-2">
      {trailing ?? <ChevronRight className="w-4 h-4" />}
    </span>
  </button>
);

// ─── Component ─────────────────────────────────────────────────────────────────

/**
 * Vendor Profile Screen — Figma node 542-561.
 *
 * Sections (top → bottom, per Figma):
 *  1. Header: back arrow + "Profile" title
 *  2. Avatar + businessName + "Verified Merchant" badge
 *  3. Stats row: Listings count (live) · Rating (static) · Earned (static)
 *  4. Vendor Mode toggle + "Go To Dashboard" CTA
 *  5. APP SETTINGS group: Security · Notifications · Help & Support
 *  6. Log Out button
 *  7. BUSINESS SETTINGS group: Business Details · Billing & Payments · Subscription Plan
 *
 * Data wiring:
 *  LIVE:  businessName, email, category, isVerified — GET /api/auth/profile (auth.routes.js:55)
 *  LIVE:  Listings count — derived from GET /api/routes filtered by createdBy (route.routes.js:19)
 *  STATIC: Rating, Earned, subscriptionStatus, isPremium, boostCredits
 *    // TODO: replace with real API response when GET /api/business/profile endpoint exists
 *    // Backend Business model has: isPremium, subscriptionStatus, boostCredits, trialEndDate
 *    // (BTBS-BACKEND/src/models/business.model.js:24-46) but no read endpoint is exposed
 *
 * Route guard: auth(el, "business") — business role only (/vendor/profile)
 */
const VendorProfile = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { session, setSession, clearSession } = useAuth();
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const scheduleToastClear = useSafeTimeout();

  const showToast = (msg: string) => {
    setToastMsg(msg);
    scheduleToastClear(() => setToastMsg(null), 3000);
  };

  // ── Live: Profile data from GET /api/auth/profile ─────────────────────────
  // Endpoint: auth.routes.js:L55 → auth.controller.js:L227-L233 → returns req.user (User model)
  const { data: profileData, isLoading: profileLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
    enabled: !!session?.token,
  });

  // No placeholder names — show a skeleton while loading, empty otherwise.
  const businessName =
    profileData?.data?.businessName ||
    session?.user?.businessName ||
    session?.user?.fullName ||
    "";

  const businessEmail =
    profileData?.data?.email ||
    session?.user?.email ||
    "";

  const businessCategory =
    profileData?.data?.category ||
    session?.user?.category ||
    "Business";

  const businessAddress =
    profileData?.data?.businessAddress ||
    session?.user?.businessAddress ||
    "";

  const profilePicture =
    profileData?.data?.profilePicture ||
    session?.user?.profilePicture ||
    null;

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      showToast(validationError);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const res = await uploadProfileAvatar(file);
      if (session) {
        setSession({
          ...session,
          user: {
            ...session.user,
            profilePicture: res.profilePicture,
          },
        });
      }
      queryClient.setQueryData<ProfileResponse>(["profile"], (old) => {
        if (!old) return old;
        return {
          ...old,
          data: {
            ...old.data,
            profilePicture: res.profilePicture,
          },
        };
      });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      showToast("Profile picture updated successfully");
    } catch (err: unknown) {
      const responseData = (err as { response?: { data?: unknown } })?.response?.data;
      const msg =
        (typeof responseData === "object" && responseData !== null &&
          typeof (responseData as { message?: unknown }).message === "string"
          ? (responseData as { message: string }).message
          : null) ||
        (typeof responseData === "string" && !responseData.startsWith("<")
          ? responseData
          : null) ||
        (err instanceof Error ? err.message : null) ||
        "Failed to upload profile picture.";
      showToast(msg);
    } finally {
      setIsUploadingAvatar(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };



  const isVerified = profileData?.data?.isVerified ?? false;

  // ── Live: Listings count — GET /api/listings/my ──────────────────────────
  // Source: listing.routes.js:32-36 | listing.controller.js:123-170 | app.js:194
  // Previously used useRoutes() filtered by createdBy — that counts transit routes, not business listings.
  // Corrected to use the dedicated GET /api/listings/my endpoint.
  const { data: myListingsData } = useQuery({
    queryKey: ["listings", "my"],
    queryFn: getMyListings,
    enabled: !!session?.token,
  });
  const myListingsCount = myListingsData?.listings?.length ?? 0;

  // ── Live: Subscription status — GET /api/subscription/status ─────────────
  const { data: subData } = useQuery({
    queryKey: ["business", "subscription"],
    queryFn: getSubscriptionStatus,
    enabled: !!session?.token,
  });
  const subStatus = subData?.subscription?.status ?? null;
  const subLabel = subStatus === "active"
    ? "Pro Business · Active"
    : subStatus === "trial"
    ? "Pro Business · Trial"
    : subStatus === "expired"
    ? "Expired — Renew Now"
    : "Free Tier";

  // ── Live: Rating from GET /api/analytics/business?period=7 ─────────────────
  const { data: analytics } = useBusinessAnalytics(7);
  const liveRating = analytics?.averageRating ? analytics.averageRating.toFixed(1) : "0.0";

  /* ── LEGACY SPEC (PRESERVED): Static placeholders ──────────────────────────
  const STATIC_RATING = 4.8;
  const STATIC_EARNED = "₦6.5M";
  ─────────────────────────────────────────────────────────────────────────── */

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleLogout = () => {
    clearSession();
    navigate("/auth/login", { replace: true });
  };

  // Initials fallback for avatar
  const initials = businessName
    .split(" ")
    .map((w: string) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex flex-col min-h-dvh bg-surface text-ink">
      {/* ── Navbar (untouched per core rules) ─────────────────────────── */}
      <BottomNavBar items={VENDOR_NAV_ITEMS} />

      {/* ── Main Content ──────────────────────────────────────────────── */}
      <main
        id="vendor-profile-main"
        className="flex-1 w-full mx-auto pt-16"
        style={{ maxWidth: "min(100%, 68rem)" }}
        aria-label="Vendor profile content"
      >
        <div className="flex flex-col gap-5 px-4 sm:px-6 pt-4 pb-20">

          {/* 1 · Header ────────────────────────────────────────────────── */}
          <div className="flex items-center gap-3 py-1">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="p-1.5 -ml-1.5 rounded-lg text-ink hover:bg-black/5 active:scale-95 transition-all"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-bold text-ink m-0">
              Profile
            </h1>
          </div>

          {/* 2 · Avatar + Name + Verified Badge ─────────────────────── */}
          <section
            aria-labelledby="vendor-name-heading"
            className="flex flex-col items-center text-center gap-2 pt-1"
          >
            {/* Avatar with Camera Upload Trigger */}
            <div className="relative mb-1">
              <input
                ref={fileInputRef}
                type="file"
                accept={IMAGE_ACCEPT_ATTR}
                className="hidden"
                onChange={handleAvatarFileChange}
              />
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-brand-700 border-[3px] border-white shadow-md flex items-center justify-center overflow-hidden relative">
                {profilePicture ? (
                  <img
                    src={profilePicture}
                    alt={businessName || "Business avatar"}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />
                ) : (
                  <span className="text-2xl sm:text-3xl font-bold text-white select-none">
                    {initials}
                  </span>
                )}
                {isUploadingAvatar && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <Loader2 className="w-6 h-6 text-white animate-spin" />
                  </div>
                )}
              </div>

              {/* Camera Upload Button */}
              <button
                type="button"
                id="vendor-avatar-upload-btn"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingAvatar}
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-brand-700 text-white border-2 border-white flex items-center justify-center shadow-md hover:bg-brand-800 active:scale-95 transition-all cursor-pointer z-10"
                aria-label="Upload profile picture"
              >
                {isUploadingAvatar ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Camera className="w-3.5 h-3.5" />
                )}
              </button>
            </div>


            {businessName ? (
              <h2
                id="vendor-name-heading"
                className="text-xl sm:text-2xl font-bold text-ink m-0 tracking-tight"
              >
                {businessName}
              </h2>
            ) : (
              <h2 id="vendor-name-heading" className="m-0">
                {profileLoading ? (
                  <span
                    className="block h-7 w-40 rounded-lg bg-line animate-pulse"
                    aria-label="Loading business name"
                  />
                ) : (
                  <span className="text-sm font-semibold text-ink-faint">Business name not set</span>
                )}
              </h2>
            )}

            {/* Verified Merchant pill — Figma: green bg, white text */}
            {isVerified && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-600 text-white text-xs font-semibold">
                <BadgeCheck className="w-3.5 h-3.5" strokeWidth={2.5} />
                Verified Merchant
              </span>
            )}


            {/* Category + Email sub-labels */}
            {businessCategory && (
              <p className="text-xs text-ink-muted m-0 capitalize">{businessCategory}</p>
            )}
            {businessEmail && (
              <p className="text-xs text-ink-faint m-0">{businessEmail}</p>
            )}
          </section>

          {/* 3 · Stats Row: Listings · Rating · Earned ──────────────── */}
          <section aria-label="Business statistics">
            <div className="grid grid-cols-3 bg-surface rounded-2xl p-4 sm:p-5 border border-black/5 shadow-sm text-center">
              {/* Listings — LIVE (GET /api/listings/my). Clickable → /vendor/listings */}
              <button
                type="button"
                id="stat-listings-btn"
                onClick={() => navigate("/vendor/listings")}
                className="flex flex-col items-center justify-center border-r border-black/8 pr-2 hover:opacity-75 active:scale-95 transition-all cursor-pointer"
                aria-label={`${myListingsCount} listings — view all`}
              >
                <span className="text-2xl sm:text-3xl font-extrabold text-ink">
                  {myListingsCount}
                </span>
                <span className="text-[11px] sm:text-xs font-bold text-ink-muted mt-0.5">
                  Listings
                </span>
              </button>

              {/* Rating — LIVE (GET /api/analytics/business) */}
              <div className="flex flex-col items-center justify-center border-r border-black/8 px-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-ink flex items-baseline gap-0.5">
                  {liveRating}
                  <Star className="w-4 h-4 text-brand-600 fill-brand-600 mb-0.5" />
                </span>
                <span className="text-[11px] sm:text-xs font-bold text-ink-muted mt-0.5">
                  Rating
                </span>
              </div>

              {/* Earned — PENDING (No backend revenue model yet; marked as pending consistent with CTR/Conversion) */}
              <div className="flex flex-col items-center justify-center pl-2" title="Revenue tracking coming soon">
                <span className="text-2xl sm:text-3xl font-extrabold text-ink-muted">
                  --
                </span>
                <span className="text-[11px] sm:text-xs font-bold text-ink-muted mt-0.5">
                  Earned
                </span>
              </div>
            </div>
          </section>

          {/* 4 · Vendor Mode Toggle + Go To Dashboard ────────────────── */}
          <section className="bg-white rounded-2xl border border-black/6 shadow-sm overflow-hidden divide-y divide-black/5">
            {/* Vendor Mode toggle */}
            <div className="flex items-center justify-between px-4 py-3.5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-ink flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink m-0">Vendor Mode</p>
                  <p className="text-xs text-ink-muted m-0 mt-0.5">Switch to Consumer Mode</p>
                </div>
              </div>
              {/* Toggle — currently always ON for business accounts */}
              <button
                type="button"
                id="vendor-mode-toggle"
                aria-label="Vendor mode is active"
                className="w-12 h-6 rounded-full bg-ink flex items-center px-0.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700"
                onClick={() => showToast("Switch to consumer mode is not yet supported.")}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-sm ml-auto transition-all" />
              </button>
            </div>

            {/* Go To Dashboard — yellow CTA */}
            <div className="px-4 py-3.5">
              <button
                type="button"
                id="go-to-dashboard-btn"
                onClick={() => navigate("/vendor/home")}
                className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-ink hover:bg-black active:scale-[0.99] text-white font-bold text-sm transition-all"
              >
                <div className="flex items-center gap-2">
                  <LayoutDashboard className="w-4 h-4" />
                  Go To Dashboard
                </div>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* 5 · APP SETTINGS ────────────────────────────────────────── */}
          <section aria-label="App settings">
            <SettingsGroupLabel>App Settings</SettingsGroupLabel>
            <div className="bg-white rounded-2xl border border-black/6 shadow-sm overflow-hidden divide-y divide-black/5 mt-2">
              <MenuRow
                id="menu-security"
                icon={<Shield className="w-5 h-5" />}
                title="Security"
                subtitle="Password and account security"
                onClick={() => setActiveModal("Security")}
              />
              <MenuRow
                id="menu-notifications"
                icon={<Bell className="w-5 h-5" />}
                title="Notifications"
                subtitle="Alerts for listings and orders"
                onClick={() => setActiveModal("Notifications")}
              />
              <MenuRow
                id="menu-help"
                icon={<HelpCircle className="w-5 h-5" />}
                title="Help & Support"
                subtitle="FAQs and contact us"
                onClick={() => setActiveModal("Help & Support")}
              />
            </div>
          </section>

          {/* 6 · Log Out ─────────────────────────────────────────────── */}
          <section aria-label="Log out">
            <button
              type="button"
              id="logout-btn"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl bg-danger-50 border border-danger/20 text-danger font-semibold text-sm hover:bg-danger-50 active:scale-[0.99] transition-all shadow-sm"
            >
              <LogOut className="w-4.5 h-4.5" />
              <span>Log Out</span>
            </button>
          </section>

          {/* 7 · BUSINESS SETTINGS ───────────────────────────────────── */}
          <section aria-label="Business settings">
            <SettingsGroupLabel>Business Settings</SettingsGroupLabel>
            <div className="rounded-2xl overflow-hidden divide-y divide-brand-600/30 mt-2">

              {/* Business Details */}
              <MenuRow
                id="menu-business-details"
                iconBg="bg-brand-50"
                icon={<Store className="w-5 h-5 text-brand-700" />}
                title="Business Details"
                subtitle="Manage address, categories, etc."
                onClick={() => setActiveModal("Business Details")}
              />

              {/* Billing & Payments */}
              <MenuRow
                id="menu-billing"
                iconBg="bg-brand-50"
                icon={<CreditCard className="w-5 h-5 text-brand-700" />}
                title="Billing & Payments"
                subtitle="Paystack account, history"
                onClick={() => navigate(
                  subStatus === "active" || subStatus === "trial"
                    ? "/vendor/subscription"
                    : "/vendor/upgrade"
                )}
              />

              {/* Subscription Plan — live from GET /api/subscription/status */}
              <div className="flex items-center justify-between px-4 py-3.5 bg-white hover:bg-surface transition-colors group">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center shrink-0">
                    <BadgeCheck className="w-5 h-5 text-brand-700" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink m-0">Subscription Plan</p>
                    <p className={`text-xs m-0 mt-0.5 font-medium ${
                      subStatus === "expired" ? "text-danger" : "text-ink-muted"
                    }`}>
                      {subLabel}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  id="manage-subscription-btn"
                  onClick={() => navigate(
                    subStatus === null || subStatus === "expired"
                      ? "/vendor/upgrade"
                      : "/vendor/subscription"
                  )}
                  className="px-3 py-1 rounded-lg bg-brand-600 text-white text-xs font-bold hover:bg-brand-800 active:scale-95 transition-all shrink-0"
                >
                  {subStatus === null || subStatus === "expired" ? "UPGRADE" : "MANAGE"}
                </button>
              </div>
            </div>
          </section>

        </div>
      </main>

      {/* ── Help & Support Modal with tap-to-call action ──────────── */}
      <HelpSupportModal
        isOpen={activeModal === "Help & Support"}
        onClose={() => setActiveModal(null)}
        title="Help & Support"
        subtitle="Need help managing your merchant profile, listings, billing, or promotion tools? Call our team directly."
        role="vendor"
      />

      {/* ── Business Details Live Modal ────────────────────────────────────── */}
      <EditBusinessDetailsModal
        isOpen={activeModal === "Business Details"}
        onClose={() => setActiveModal(null)}
        initialBusinessName={businessName}
        initialCategory={businessCategory}
        initialBusinessAddress={businessAddress}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["profile"] });
          // Listings embed businessName/category — refresh them too.
          queryClient.invalidateQueries({ queryKey: ["listings", "my"] });
          showToast("Business details updated successfully");
        }}
      />

      {/* ── Lightweight modal stub for non-data settings items (Security, Notifications) ─────── */}
      {activeModal && activeModal !== "Help & Support" && activeModal !== "Business Details" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="vendor-profile-modal-title"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl border border-black/10 flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              id="vendor-profile-modal-title"
              className="text-lg font-bold text-ink m-0"
            >
              {activeModal}
            </h3>
            <p className="text-sm text-ink-soft m-0">
              This section is ready to be wired to a live settings service when the backend configuration endpoint is available.
            </p>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="w-full py-2.5 px-4 rounded-xl bg-ink text-white font-medium text-sm hover:bg-black transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}


      {/* ── Toast ──────────────────────────────────────────────────── */}
      <Toast message={toastMsg} />
    </div>
  );
};

export default VendorProfile;
