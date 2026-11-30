import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  BottomNavBar,
  PageHeader,
  BackButton,
  NotificationBell,
  ConfidenceBadge,
  Toast,
} from "../../components";
import { useAuth } from "../../contexts/AuthContext";
import { useRoutes } from "../../hooks/useRoutes";
import { useToast } from "../../hooks/useToast";
import { useDialogA11y } from "../../hooks/useDialogA11y";
import {
  getRoutePlaceName,
  formatFareRange,
  formatTimeAgo,
  type Route,
} from "../../types/routes";
import {
  getSavedRouteIds,
  syncSavedRoutesFromServer,
  removeRouteId,
} from "../../services/savedRoutes";

/**
 * Saved Routes Screen — Dedicated commuter page.
 *
 * KNOWN ARCHITECTURAL LIMITATION & FUTURE BACKEND TASK:
 * Saved routes are persisted to browser `localStorage` namespaced by user ID (`session.user._id`).
 * Because there is currently no user saved-routes endpoint in BTBS-BACKEND, this is scoped strictly
 * per-browser/per-device and does not synchronize across devices.
 * Future Backend Task: Replace localStorage persistence with a dedicated backend API endpoint
 * (e.g. GET/POST/DELETE /api/users/saved-routes) once server schema is introduced.
 */

// ── Icons ──────────────────────────────────────────────────────────────────────

const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <circle cx="8" cy="8" r="5.5" stroke="#6B7280" strokeWidth="1.5" />
    <path d="M12.5 12.5L15.5 15.5" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const BookmarkFilledIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="#0D8A74" stroke="#0A6B5C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
  </svg>
);

const ClockIcon = () => (
  <svg width="13" height="13" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <circle cx="6" cy="6" r="5" stroke="#6B7280" strokeWidth="1.2" />
    <path d="M6 3.5V6L7.5 7.5" stroke="#6B7280" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M3 7H11M11 7L7.5 3.5M11 7L7.5 10.5" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ─── Component ─────────────────────────────────────────────────────────────────

const SavedRoutes = () => {
  const navigate = useNavigate();
  const { session } = useAuth();
  const userId = session?.user?._id || session?.user?.id;

  // Live query for all routes across the transit network
  const { data: allRoutes = [], isLoading } = useRoutes();

  // Read persisted saved route IDs from namespaced localStorage
  // (re-read when the user changes — adjusted during render, no effect needed)
  const [savedState, setSavedState] = useState(() => ({
    userId,
    ids: getSavedRouteIds(userId),
  }));
  if (savedState.userId !== userId) {
    setSavedState({ userId, ids: getSavedRouteIds(userId) });
  }
  // Pull the account's saved routes (synced across devices)
  useEffect(() => {
    let cancelled = false;
    syncSavedRoutesFromServer(userId).then((ids) => {
      if (!cancelled) setSavedState({ userId, ids });
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);
  const savedIds = savedState.ids;
  const [filterQuery, setFilterQuery] = useState("");
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const { toastMessage, showToast } = useToast();
  const dialogRef = useDialogA11y<HTMLDivElement>(Boolean(selectedRoute), () =>
    setSelectedRoute(null)
  );

  // Filter live routes down to only user-saved IDs
  const savedRoutes: Route[] = allRoutes.filter(
    (r) => savedIds.includes(r._id) || (r.id && savedIds.includes(r.id))
  );

  // Remove action — permanently persists to localStorage
  const handleRemoveSaved = (routeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedIds = removeRouteId(routeId, userId);
    setSavedState({ userId, ids: updatedIds });
    if (selectedRoute && (selectedRoute._id === routeId || selectedRoute.id === routeId)) {
      setSelectedRoute(null);
    }
    showToast("Route removed from saved list");
  };

  // Client-side text filter on saved corridors
  const filteredRoutes = savedRoutes.filter((r) => {
    const origin = getRoutePlaceName(r.origin).toLowerCase();
    const dest = getRoutePlaceName(r.destination).toLowerCase();
    const vehicle = (r.vehicleType || "").toLowerCase();
    const query = filterQuery.toLowerCase();
    return (
      origin.includes(query) ||
      dest.includes(query) ||
      vehicle.includes(query)
    );
  });

  return (
    <div className="flex flex-col min-h-dvh bg-surface text-ink">
      {/* 1 · Fixed Top Navigation Bar */}
      <BottomNavBar />

      {/* 2 · Main Content Area */}
      <main
        id="saved-routes-main"
        className="flex-1 w-full mx-auto pt-16"
        style={{ maxWidth: "min(100%, 68rem)" }}
        aria-label="Saved routes content"
      >
        <div className="flex flex-col gap-5 px-4 sm:px-6 pt-6 pb-16">
          
          {/* Header Title with Back Button and Notification Bell */}
          <PageHeader
            title="Saved Routes"
            className="px-0 pt-0 pb-0"
            leading={
              <BackButton
                onClick={() => navigate(-1)}
                aria-label="Go back to previous page"
              />
            }
            trailing={<NotificationBell />}
          />

          {/* Subtitle / Counter */}
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-ink-soft m-0">
              Quick access to your regular commute corridors
            </p>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-surface text-ink-soft">
              {savedRoutes.length} Saved
            </span>
          </div>

          {/* Search Filter Input (shown when user has saved routes) */}
          {savedRoutes.length > 0 && (
            <div className="relative flex items-center">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">
                <SearchIcon />
              </span>
              <input
                id="saved-routes-filter"
                type="text"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Search saved origins or destinations…"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface text-sm text-ink placeholder:text-ink-muted outline-none focus:ring-2 focus:ring-brand-100/60 transition-all border border-black/5"
              />
            </div>
          )}

          {/* Routes List */}
          <section aria-label="Saved routes list" className="flex flex-col gap-3.5 pt-1">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-8 h-8 border-3 border-brand-700 border-t-transparent rounded-full animate-spin mb-3" />
                <p className="text-xs text-ink-muted">Loading your saved routes…</p>
              </div>
            ) : filteredRoutes.length === 0 ? (
              /* Genuine Empty State */
              <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white rounded-2xl border border-black/6">
                <div className="w-14 h-14 rounded-full bg-surface flex items-center justify-center text-ink-muted mb-3">
                  <BookmarkFilledIcon />
                </div>
                <h3 className="text-base font-bold text-ink m-0">
                  {savedRoutes.length === 0 ? "No saved routes yet" : "No matches found"}
                </h3>
                <p className="text-xs sm:text-sm text-ink-muted max-w-xs mt-1 mb-5">
                  {savedRoutes.length === 0
                    ? "Bookmark your frequent transit routes from route details for 1-tap commute updates."
                    : "Try searching with a different station or bus stop name."}
                </p>
                <button
                  type="button"
                  id="explore-routes-btn"
                  onClick={() => navigate("/routes")}
                  className="py-2.5 px-5 rounded-xl bg-ink text-white font-bold text-sm hover:brightness-95 active:scale-95 transition-all shadow-sm cursor-pointer"
                >
                  Explore Routes
                </button>
              </div>
            ) : (
              /* Live Filtered Saved Route Cards */
              filteredRoutes.map((route) => {
                const originName = getRoutePlaceName(route.origin);
                const destName = getRoutePlaceName(route.destination);
                const fareDisplay = formatFareRange(route.fareLow, route.fareHigh);
                const routeKey = route._id || route.id || "";

                return (
                  <div
                    key={routeKey}
                    onClick={() => setSelectedRoute(route)}
                    className="bg-white rounded-2xl p-4 sm:p-5 border border-black/6 shadow-sm hover:border-black/15 transition-all cursor-pointer group flex flex-col gap-3"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      // Ignore keys bubbling from the nested remove button
                      if (e.target !== e.currentTarget) return;
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedRoute(route);
                      }
                    }}
                    aria-label={`View details for route from ${originName} to ${destName}`}
                  >
                    {/* Top row: Tags + Bookmark toggle */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-surface text-ink-soft text-xs font-semibold capitalize">
                          {route.vehicleType}
                        </span>
                        <ConfidenceBadge level={route.confidenceLevel} />
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleRemoveSaved(routeKey, e)}
                        title="Remove from saved routes"
                        className="p-1.5 rounded-lg text-brand-600 hover:bg-surface transition-colors cursor-pointer"
                        aria-label={`Remove ${originName} to ${destName} from saved routes`}
                      >
                        <BookmarkFilledIcon />
                      </button>
                    </div>

                    {/* Middle row: Origin -> Destination */}
                    <div className="flex items-center gap-2 text-ink">
                      <span className="font-bold text-base sm:text-lg tracking-tight truncate">
                        {originName}
                      </span>
                      <span className="text-ink-muted shrink-0">
                        <ArrowRightIcon />
                      </span>
                      <span className="font-bold text-base sm:text-lg tracking-tight truncate">
                        {destName}
                      </span>
                    </div>

                    {/* Bottom row: Creation timestamp / Fare range */}
                    <div className="flex items-center justify-between pt-2 border-t border-black/5 text-xs text-ink-muted">
                      <div className="flex items-center gap-3">
                        {route.createdAt && (
                          <span className="flex items-center gap-1 font-medium">
                            <ClockIcon />
                            {formatTimeAgo(route.createdAt)}
                          </span>
                        )}
                        {route.createdAt && <span>•</span>}
                        <span className="font-bold text-ink">
                          {fareDisplay}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-brand-700 bg-brand-100/30 px-2 py-0.5 rounded-md">
                        Saved Corridor
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </section>

        </div>
      </main>

      {/* Route Detail Modal / Slide-over preview */}
      {selectedRoute && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelectedRoute(null)}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="saved-route-dialog-title"
            className="bg-white rounded-t-3xl sm:rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-black/10 flex flex-col gap-4 max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom-5 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-black/8 pb-3">
              <div>
                <span className="text-xs font-bold text-ink-muted">
                  Saved Corridor
                </span>
                <h3 id="saved-route-dialog-title" className="text-lg font-bold text-ink m-0 flex items-center gap-1.5">
                  <span>{getRoutePlaceName(selectedRoute.origin)}</span>
                  <span className="text-ink-muted">→</span>
                  <span>{getRoutePlaceName(selectedRoute.destination)}</span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRoute(null)}
                className="w-8 h-8 rounded-full bg-surface flex items-center justify-center text-ink-soft hover:bg-line transition-colors cursor-pointer"
                aria-label="Close route detail modal"
              >
                ✕
              </button>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 gap-2 bg-surface p-3.5 rounded-xl border border-black/5 text-center">
              <div>
                <span className="text-xs text-ink-muted block">Est. Fare</span>
                <span className="text-sm sm:text-base font-bold text-ink">
                  {formatFareRange(selectedRoute.fareLow, selectedRoute.fareHigh)}
                </span>
              </div>
              <div className="border-l border-black/8">
                <span className="text-xs text-ink-muted block">Transit Mode</span>
                <span className="text-sm sm:text-base font-bold text-ink capitalize">
                  {selectedRoute.vehicleType}
                </span>
              </div>
            </div>

            {/* Transit Guidance & Confidence */}
            <div className="flex flex-col gap-2.5 text-sm text-ink-soft">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-ink">Confidence Score</span>
                <ConfidenceBadge level={selectedRoute.confidenceLevel} />
              </div>
              {selectedRoute.boardingPoint && (
                <div className="p-3 bg-surface rounded-xl text-xs text-ink-soft">
                  <strong className="text-ink">Boarding Point:</strong>{" "}
                  {getRoutePlaceName(selectedRoute.boardingPoint)}
                </div>
              )}
            </div>

            {/* CTA Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  const targetId = selectedRoute._id || selectedRoute.id;
                  setSelectedRoute(null);
                  navigate(`/routes/${encodeURIComponent(targetId ?? "")}`);
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-ink text-white font-bold text-sm hover:brightness-95 transition-all text-center cursor-pointer shadow-xs"
              >
                View Full Route Details
              </button>
              <button
                type="button"
                onClick={() => setSelectedRoute(null)}
                className="py-3 px-4 rounded-xl bg-surface text-ink font-medium text-sm hover:bg-line transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      <Toast message={toastMessage} />
    </div>
  );
};

export default SavedRoutes;
