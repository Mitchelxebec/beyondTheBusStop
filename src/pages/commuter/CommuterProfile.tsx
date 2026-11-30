import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "../../hooks/useToast";
import {
  BottomNavBar,
  PageHeader,
  NotificationBell,
  Toast,
  HelpSupportModal,
  EditCommuterProfileModal,
} from "../../components";
import { useAuth } from "../../contexts/AuthContext";
import { getProfile, uploadProfileAvatar } from "../../services/auth";
import { getSavedRouteIds } from "../../services/savedRoutes";
import type { ProfileResponse } from "../../types/auth";
import { Edit2, Camera, Loader2 } from "lucide-react";

// ── Icons ──────────────────────────────────────────────────────────────────────

const BookmarkNavIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
  </svg>
);

const BellMenuIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

const SettingsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const HelpIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const StorefrontIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const LogoutIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const CheckCircleBadge = () => (
  <span className="inline-flex w-4.5 h-4.5 rounded-full bg-brand-600 border border-white items-center justify-center text-white shadow-2xs shrink-0" aria-label="Verified commuter" title="Verified Commuter">
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  </span>
);

// ─── Component ─────────────────────────────────────────────────────────────────

/**
 * Commuter Profile Screen — Figma node 178:387.
 * Displays verified user identity, real saved-routes count, navigation menu items,
 * direct link to Vendors Dashboard (/vendor/home), and session logout.
 */
const CommuterProfile = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { session, setSession, clearSession } = useAuth();
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const { toastMessage, showToast } = useToast();
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  // ── Live: Profile data from GET /api/auth/profile ─────────────────────────
  const { data: profileData, isLoading: isProfileLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
    enabled: !!session?.token,
  });

  // No placeholder name: show a skeleton until the real name is known
  const userName =
    profileData?.data?.fullName ||
    session?.user?.fullName ||
    "";
  const isNamePending = !userName && isProfileLoading;

  const profilePicture =
    profileData?.data?.profilePicture ||
    session?.user?.profilePicture ||
    null;

  // ── Real Saved Routes Count from LocalStorage Service ─────────────────────
  const userId = session?.user?.id || (session?.user as { _id?: string } | undefined)?._id;
  const savedRouteIds = getSavedRouteIds(userId);
  const savedRoutesCount = savedRouteIds.length;

  const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "image/webp",
  ];
  const ALLOWED_EXTENSIONS = [".jpeg", ".jpg", ".png", ".gif", ".webp"];

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!ALLOWED_IMAGE_TYPES.includes(file.type) && !ALLOWED_EXTENSIONS.includes(extension)) {
      showToast("Only JPEG, JPG, PNG, GIF, and WEBP image formats are supported.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast("Image file size must be less than 5MB.");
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
      const e = err as {
        response?: { data?: { message?: string } | string };
        message?: string;
      };
      const data = e?.response?.data;
      const msg =
        (typeof data === "object" ? data?.message : undefined) ||
        (typeof data === "string" && !data.startsWith("<") ? data : null) ||
        e?.message ||
        "Failed to upload profile picture.";
      showToast(msg);
    } finally {
      setIsUploadingAvatar(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // Logout handler
  const handleLogout = () => {
    clearSession();
    navigate("/auth/login", { replace: true });
  };

  return (
    <div className="flex flex-col min-h-dvh bg-surface text-ink">
      {/* 1 · Fixed Top Navigation Bar (Untouched per core rules) */}
      <BottomNavBar />

      {/* 2 · Main Content Area */}
      <main
        id="profile-main"
        className="flex-1 w-full mx-auto pt-16"
        style={{ maxWidth: "min(100%, 68rem)" }}
        aria-label="Commuter profile content"
      >
        <div className="flex flex-col gap-6 px-4 sm:px-6 pt-6 pb-16">
          
          {/* Header Title with Notification Bell */}
          <PageHeader
            title="Profile"
            className="px-0 pt-0 pb-0"
            trailing={
              <NotificationBell
                hasUnread={false}
                onClick={() => setActiveModal("Notifications")}
              />
            }
          />

          {/* User Hero Section (Avatar + Name) */}
          <section
            aria-labelledby="profile-user-heading"
            className="flex flex-col items-center justify-center text-center pt-2"
          >
            {/* Avatar with Camera Upload Trigger */}
            <div className="relative mb-3.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                className="hidden"
                onChange={handleAvatarFileChange}
              />
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-white shadow-md bg-line flex items-center justify-center relative">
                {profilePicture ? (
                  <img
                    src={profilePicture}
                    alt={userName || "Profile picture"}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />
                ) : userName ? (
                  <span className="text-2xl font-bold text-ink-soft">
                    {userName.charAt(0)}
                  </span>
                ) : (
                  <span className="w-full h-full bg-line animate-pulse" aria-hidden="true" />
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
                id="commuter-avatar-upload-btn"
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


            {/* User Name + Verified Badge + Edit Button */}
            <div className="flex items-center justify-center gap-2">
              <h1
                id="profile-user-heading"
                className="text-xl font-bold tracking-tight text-ink m-0"
              >
                {userName ? (
                  userName
                ) : (
                  <span
                    className={`inline-block h-6 w-36 rounded-md bg-line align-middle ${
                      isNamePending ? "animate-pulse" : ""
                    }`}
                    aria-label={isNamePending ? "Loading name" : "Name unavailable"}
                  />
                )}
              </h1>
              <CheckCircleBadge />
              <button
                type="button"
                id="edit-profile-btn"
                onClick={() => setActiveModal("Edit Profile")}
                className="p-1.5 rounded-full text-ink-muted hover:text-brand-700 hover:bg-brand-800/10 transition-colors cursor-pointer"
                aria-label="Edit Profile Name"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </section>

          {/* Commuter Quick Stats Section (Real Saved Routes Count) */}
          <section aria-label="Saved routes summary" className="w-full">
            <button
              type="button"
              id="profile-saved-routes-card"
              onClick={() => navigate("/saved-routes")}
              className="w-full bg-surface rounded-2xl p-4 sm:p-5 border border-black/5 shadow-2xs flex items-center justify-between hover:bg-line active:scale-[0.99] transition-all cursor-pointer text-left group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-brand-700/10 flex items-center justify-center text-brand-700 shrink-0 group-hover:scale-105 transition-transform">
                  <BookmarkNavIcon />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-ink-muted">
                    Saved Routes
                  </span>
                  <span className="text-sm font-semibold text-ink">
                    {savedRoutesCount === 1
                      ? "1 route bookmarked"
                      : `${savedRoutesCount} routes bookmarked`}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-brand-700">
                  {savedRoutesCount}
                </span>
                <span className="text-ink-faint group-hover:text-ink transition-colors">
                  <ChevronRightIcon />
                </span>
              </div>
            </button>
          </section>

          {/* Menu Action Items Card */}
          <section aria-label="Account navigation menu" className="w-full">
            <div className="bg-white rounded-2xl border border-black/6 shadow-sm overflow-hidden divide-y divide-black/5">
              
              {/* Item 1 · Saved Routes */}
              <button
                type="button"
                id="menu-saved-routes"
                onClick={() => navigate("/saved-routes")}
                className="w-full flex items-center justify-between p-4 hover:bg-surface transition-colors text-left group"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center text-ink-soft group-hover:text-ink transition-colors">
                    <BookmarkNavIcon />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-semibold text-ink m-0">
                      Saved Routes
                    </h2>
                    <p className="text-xs text-ink-muted m-0 mt-0.5">
                      Manage your daily commutes
                    </p>
                  </div>
                </div>
                <span className="text-ink-faint group-hover:text-ink transition-colors">
                  <ChevronRightIcon />
                </span>
              </button>

              {/* Item 2 · Notifications */}
              <button
                type="button"
                id="menu-notifications"
                onClick={() => setActiveModal("Notifications & Alerts")}
                className="w-full flex items-center justify-between p-4 hover:bg-surface transition-colors text-left group"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center text-ink-soft group-hover:text-ink transition-colors">
                    <BellMenuIcon />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-semibold text-ink m-0">
                      Notifications
                    </h2>
                    <p className="text-xs text-ink-muted m-0 mt-0.5">
                      Alerts and delay updates
                    </p>
                  </div>
                </div>
                <span className="text-ink-faint group-hover:text-ink transition-colors">
                  <ChevronRightIcon />
                </span>
              </button>

              {/* Item 3 · Settings */}
              <button
                type="button"
                id="menu-settings"
                onClick={() => setActiveModal("Account Settings")}
                className="w-full flex items-center justify-between p-4 hover:bg-surface transition-colors text-left group"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center text-ink-soft group-hover:text-ink transition-colors">
                    <SettingsIcon />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-semibold text-ink m-0">
                      Settings
                    </h2>
                    <p className="text-xs text-ink-muted m-0 mt-0.5">
                      App preferences and account
                    </p>
                  </div>
                </div>
                <span className="text-ink-faint group-hover:text-ink transition-colors">
                  <ChevronRightIcon />
                </span>
              </button>

              {/* Item 4 · Help & Support */}
              <button
                type="button"
                id="menu-help"
                onClick={() => setActiveModal("Help & Support Center")}
                className="w-full flex items-center justify-between p-4 hover:bg-surface transition-colors text-left group"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center text-ink-soft group-hover:text-ink transition-colors">
                    <HelpIcon />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-semibold text-ink m-0">
                      Help & Support
                    </h2>
                    <p className="text-xs text-ink-muted m-0 mt-0.5">
                      FAQs and contact us
                    </p>
                  </div>
                </div>
                <span className="text-ink-faint group-hover:text-ink transition-colors">
                  <ChevronRightIcon />
                </span>
              </button>

            </div>
          </section>

          {/* Vendors Dashboard CTA Card — preserved for future vendor onboarding */}
          <section aria-label="Vendors Dashboard link">
            <button
              type="button"
              id="vendors-dashboard-btn"
              onClick={() => showToast("Vendor signup and merchant portal onboarding are coming soon!")}
              className="w-full flex items-center justify-between p-4 sm:p-5 rounded-2xl bg-brand-50 border border-brand-600/40 text-ink shadow-xs hover:bg-brand-100 active:scale-[0.99] transition-all text-left group cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-brand-700 text-brand-600 flex items-center justify-center shrink-0">
                  <StorefrontIcon />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-ink m-0">
                      Vendors Dashboard
                    </h2>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-brand-600 text-brand-700">
                      Coming Soon
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-ink-muted font-normal m-0 mt-0.5">
                    Vendor signup coming soon — manage transit corridor listings
                  </p>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-line text-ink-soft flex items-center justify-center shrink-0 group-hover:bg-line transition-colors">
                <ChevronRightIcon />
              </div>
            </button>
          </section>

          {/* Logout Action Button */}
          <section aria-label="Account logout" className="pt-2">
            <button
              type="button"
              id="logout-btn"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl bg-white border border-danger/20 text-danger font-bold text-sm hover:bg-danger-50 active:scale-[0.99] transition-all shadow-sm"
            >
              <LogoutIcon />
              <span>Log Out</span>
            </button>
          </section>

        </div>
      </main>

      {/* Help & Support Modal with direct tap-to-call action */}
      <HelpSupportModal
        isOpen={activeModal === "Help & Support Center"}
        onClose={() => setActiveModal(null)}
        title="Help & Support Center"
        subtitle="Have questions about transit corridors, saved routes, or safety features? Call our support team directly."
        role="commuter"
      />

      {/* Edit Profile Modal */}
      <EditCommuterProfileModal
        isOpen={activeModal === "Edit Profile"}
        onClose={() => setActiveModal(null)}
        initialFullName={userName}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["profile"] });
          showToast("Profile name updated successfully");
        }}
      />

      {/* Lightweight modal stub for non-data menu triggers (Security, Notifications, Preferences) */}
      {activeModal && activeModal !== "Help & Support Center" && activeModal !== "Edit Profile" && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl border border-black/10 flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-ink m-0">
              {activeModal}
            </h3>
            <p className="text-sm text-ink-soft m-0">
              This section is configured and ready for live user preferences when the backend configuration service is connected.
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


      {/* Floating Toast Notification */}
      <Toast message={toastMessage} />
    </div>
  );
};

export default CommuterProfile;
