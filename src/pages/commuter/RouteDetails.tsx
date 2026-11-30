import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Share2,
  ArrowRight,
  TrendingUp,
  Coins,
  X,
  Clock,
  Bookmark,
  Flag,
  CheckCircle2,
} from "lucide-react";

import {
  BottomNavBar,
  PageHeader,
  BackButton,
  ConfidenceBadge,
  PrimaryButton,
  SecondaryButton,
  Toast,
  VENDOR_NAV_ITEMS,
  NearbyEssentialsSection,
  ReportRouteModal,
  ConfirmRouteModal,
} from "../../components";
import RouteMap from "../../components/RouteMap";
import { useAuth } from "../../contexts/AuthContext";
import { useRouteById, useRouteCoordinates, ROUTE_QUERY_KEYS } from "../../hooks/useRoutes";
import { useToast } from "../../hooks/useToast";
import { getRoutePlaceName, formatFareRange, formatTimeAgo, normalizeRoute, type Route } from "../../types/routes";
import {
  isRouteSaved,
  saveRouteId,
  removeRouteId,
} from "../../services/savedRoutes";
import { getMergedNearbyEssentials } from "../../services/locations";
import {
  getSessionConfirmed,
  recordSessionConfirmed,
} from "../../services/confirmations";

/**
 * RouteDetails Page Component
 *
 * Dedicated Route Details screen matching Figma node 178:1151.
 * Connects live transit route corridors, Leaflet OpenStreetMap visualizer,
 * Google Places proximity essentials (origin & destination), static vendor placeholders,
 * and live trip-share link generation + simulated email sharing.
 */
const RouteDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { session } = useAuth();
  const isBusiness = session?.role === "business";
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Anyone can view a route; confirming, reporting, saving and sharing need an
  // account. Send guests to log in and bring them straight back here.
  const requireLogin = (action: () => void) => () => {
    if (session) {
      action();
      return;
    }
    navigate(`/auth/login?return=${encodeURIComponent(location.pathname + location.search)}`);
  };

  // ── 1. Fetch Route Details from Live Backend ────────────────────────────────
  const {
    data: route,
    isLoading: isRouteLoading,
    isError: isRouteError,
    error: routeError,
  } = useRouteById(id);

  // Extract names safely (supporting both object and string representations)
  const originName = getRoutePlaceName(route?.origin);
  const destName = getRoutePlaceName(route?.destination);
  const boardingName = getRoutePlaceName(route?.boardingPoint) || originName;
  const transferName = getRoutePlaceName(route?.transferPoint);
  const dropOffName = getRoutePlaceName(route?.dropOffPoint) || destName;

  // ── Saved Route (Bookmark) State ────────────────────────────────────────────
  const userId = session?.user?._id || session?.user?.id;
  const routeIdToTrack = route?._id || id;
  // Re-read saved state whenever the route/user changes (adjusted during render)
  const saveKey = `${routeIdToTrack ?? ""}|${userId ?? ""}`;
  const [savedState, setSavedState] = useState(() => ({
    key: saveKey,
    saved: isRouteSaved(routeIdToTrack, userId),
  }));
  if (savedState.key !== saveKey) {
    setSavedState({ key: saveKey, saved: isRouteSaved(routeIdToTrack, userId) });
  }
  const isSaved = savedState.saved;
  const { toastMessage, showToast } = useToast();

  const handleToggleSave = () => {
    if (!routeIdToTrack) return;
    if (isSaved) {
      removeRouteId(routeIdToTrack, userId);
      setSavedState({ key: saveKey, saved: false });
      showToast("Route removed from saved list");
    } else {
      saveRouteId(routeIdToTrack, userId);
      setSavedState({ key: saveKey, saved: true });
      showToast("Route bookmarked to saved routes");
    }
  };

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [confirmedRouteId, setConfirmedRouteId] = useState<string | null>(null);
  const isSessionConfirmed =
    Boolean(routeIdToTrack) &&
    (confirmedRouteId === routeIdToTrack || getSessionConfirmed(routeIdToTrack));

  // Opened from the "How much did you pay?" notification: show the confirm form
  const wantsConfirm = searchParams.get("confirm") === "1";
  useEffect(() => {
    if (wantsConfirm && route && !session) {
      navigate(`/auth/login?return=${encodeURIComponent(location.pathname + location.search)}`);
    }
  }, [wantsConfirm, route, session, navigate, location.pathname, location.search]);
  const showConfirmModal = isConfirmModalOpen || (wantsConfirm && Boolean(route) && Boolean(session));
  const closeConfirmModal = () => {
    setIsConfirmModalOpen(false);
    if (wantsConfirm) {
      setSearchParams((params) => {
        params.delete("confirm");
        return params;
      }, { replace: true });
    }
  };

  // ── 2. Coordinates for Origin & Destination ─────────────────────────────────
  // Prefer the route's stored lat/lng; fall back to a name lookup. Null until known.
  const coords = useRouteCoordinates(route);
  const hasCoords = Boolean(coords.origin && coords.dest);

  // ── 3. Live Nearby Essentials Query (Concurrent Origin & Destination + Live Vendors) ─
  const {
    data: liveNearbyPlaces = [],
    isLoading: isNearbyLoading,
    isError: isNearbyError,
    refetch: refetchNearby,
  } = useQuery({
    queryKey: [
      "nearby-essentials",
      coords.origin?.lat,
      coords.origin?.lng,
      coords.dest?.lat,
      coords.dest?.lng,
    ],
    queryFn: () => getMergedNearbyEssentials(coords.origin!, coords.dest!),
    enabled: hasCoords,
  });

  // ── 4. Loading & Error States ───────────────────────────────────────────────
  if (isRouteLoading) {
    return (
      <div className="flex flex-col min-h-dvh bg-surface">
        <BottomNavBar items={isBusiness ? VENDOR_NAV_ITEMS : undefined} />
        <main className="flex-1 w-full mx-auto pt-16 px-4 max-w-xl flex flex-col items-center justify-center py-24 gap-4">
          <div className="w-10 h-10 border-4 border-brand-700/20 border-t-brand-700 rounded-full animate-spin" />
          <p className="text-sm font-semibold text-ink">Loading route corridor details…</p>
        </main>
      </div>
    );
  }

  if (isRouteError || !route) {
    return (
      <div className="flex flex-col min-h-dvh bg-surface">
        <BottomNavBar items={isBusiness ? VENDOR_NAV_ITEMS : undefined} />
        <main className="flex-1 w-full mx-auto pt-16 px-4 max-w-xl flex flex-col items-center justify-center py-24 gap-4 text-center">
          <div className="w-14 h-14 rounded-2xl bg-danger-50 flex items-center justify-center text-danger">
            <X className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-ink m-0">Route Not Found</h2>
          <p className="text-xs text-ink-muted max-w-xs m-0">
            {routeError?.message || "The requested route corridor could not be loaded or may have been removed."}
          </p>
          <div className="pt-2">
            <SecondaryButton onClick={() => navigate("/routes")} width="auto">
              Explore Available Routes
            </SecondaryButton>
          </div>
        </main>
      </div>
    );
  }

  const calculatedInitialFare =
    typeof route.averageFare === "number" && route.averageFare > 0
      ? route.averageFare
      : typeof route.fareLow === "number" && typeof route.fareHigh === "number"
      ? Math.round((route.fareLow + route.fareHigh) / 2)
      : route.fareLow || 0;

  // ── 6. Render Full Route Details ────────────────────────────────────────────
  return (
    <div className="flex flex-col min-h-dvh bg-surface text-ink">
      {/* ── Fixed Top Navigation Bar ──────────────────────────────────────── */}
      <BottomNavBar items={isBusiness ? VENDOR_NAV_ITEMS : undefined} />

      {/* ── Main Content Container ────────────────────────────────────────── */}
      <main
        id="route-details-main"
        className="flex-1 w-full mx-auto pt-16"
        style={{ maxWidth: "min(100%, 68rem)" }}
        aria-label="Route Details & Corridor Information"
      >
        <div className="flex flex-col gap-5 px-4 sm:px-6 pt-5 pb-16">
          {/* Header Title with Back Button & Share Action */}
          <PageHeader
            title="Route Details"
            className="px-0 pt-0 pb-0"
            leading={
              <BackButton
                onClick={() => navigate(-1)}
                aria-label="Go back to previous page"
              />
            }
            trailing={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  id="toggle-save-route-btn"
                  onClick={requireLogin(handleToggleSave)}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all active:scale-95 shadow-2xs cursor-pointer ${
                    isSaved
                      ? "bg-brand-50 border-brand-600/80 text-brand-700"
                      : "bg-white border-neutral-200 text-ink-muted hover:text-ink hover:bg-neutral-50"
                  }`}
                  aria-label={isSaved ? "Remove from saved routes" : "Save this route"}
                  title={isSaved ? "Saved in bookmarks" : "Save route"}
                >
                  <Bookmark
                    className={`w-4 h-4 transition-transform ${
                      isSaved ? "fill-brand-600 text-brand-700 scale-105" : "text-ink-muted"
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={requireLogin(() => navigate("/share", {
                    state: {
                      origin: originName,
                      destination: destName,
                      fare: formatFareRange(route.fareLow, route.fareHigh),
                      routeId: route._id,
                    }
                  }))}
                  className="w-9 h-9 rounded-xl bg-white border border-neutral-200 flex items-center justify-center text-ink hover:bg-neutral-50 transition-colors shadow-2xs"
                  aria-label="Share trip details"
                  title="Share Trip"
                >
                  <Share2 className="w-4 h-4 text-brand-700" />
                </button>
              </div>
            }
          />

          {/* 1 · Live Leaflet Map Visualizer (OpenStreetMap — fully functional) */}
          <section aria-label="Route corridor map" className="flex flex-col gap-2">
            {coords.origin && coords.dest ? (
              <RouteMap
                originName={originName}
                destinationName={destName}
                boardingPointName={boardingName}
                dropOffPointName={dropOffName}
                originCoords={coords.origin}
                destinationCoords={coords.dest}
                vehicleType={route.vehicleType}
              />
            ) : (
              <div className="w-full h-64 sm:h-72 rounded-2xl border border-black/8 bg-line flex items-center justify-center text-xs text-ink-muted text-center px-6">
                {coords.isResolving
                  ? "Locating route on the map…"
                  : "We couldn't place this route on the map yet."}
              </div>
            )}
          </section>

          {/* 2 · Corridor Overview & Fares Bento Card ─────────────────────── */}
          <section
            aria-labelledby="corridor-summary-heading"
            className="bg-white rounded-2xl p-5 border border-neutral-200/80 shadow-xs flex flex-col gap-4"
          >
            {/* Origin -> Destination Header */}
            <div className="flex flex-col gap-1.5 border-b border-neutral-100 pb-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-brand-300">
                  Verified Transit Corridor
                </span>
                <ConfidenceBadge level={route.confidenceLevel} />
              </div>
              <h1 id="corridor-summary-heading" className="text-xl sm:text-2xl font-bold text-ink m-0 flex items-center gap-2 flex-wrap">
                <span>{originName}</span>
                <ArrowRight className="w-5 h-5 text-ink-faint shrink-0" aria-hidden="true" />
                <span>{destName}</span>
              </h1>
              {route.createdAt && (
                <div className="flex items-center gap-1.5 text-xs text-ink-muted mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-brand-700" />
                  <span>Added {formatTimeAgo(route.createdAt)}</span>
                </div>
              )}
            </div>

            {/* Fare & Mode Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-surface p-3.5 rounded-xl border border-black/5">
              {/* Metric 1: Fare Range */}
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-ink-muted flex items-center gap-1">
                  <Coins className="w-3 h-3 text-brand-600" /> Estimated Fare
                </span>
                <span className="text-base sm:text-lg font-black text-ink">
                  {formatFareRange(route.fareLow, route.fareHigh)}
                </span>
                <span className="text-[10px] text-ink-muted">Standard fare window</span>
              </div>

              {/* Metric 2: Average Confirmed Fare */}
              <div className="flex flex-col border-l border-neutral-200/80 pl-3">
                <span className="text-[10px] font-bold text-ink-muted flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-brand-700" /> Avg. Confirmed
                </span>
                <span className="text-base sm:text-lg font-black text-brand-700">
                  {typeof route.averageFare === "number"
                    ? `₦${route.averageFare.toLocaleString()}`
                    : typeof route.fareLow === "number" && typeof route.fareHigh === "number"
                    ? `₦${Math.round((route.fareLow + route.fareHigh) / 2).toLocaleString()}`
                    : "—"}
                </span>
                <span className="text-[10px] text-brand-700 font-medium">
                  {route.totalConfirmations ? `${route.totalConfirmations} confirmations` : "Community verified"}
                </span>
              </div>

              {/* Metric 3: Transit Mode */}
              <div className="col-span-2 sm:col-span-1 flex flex-col sm:border-l sm:border-neutral-200/80 sm:pl-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-neutral-200/60">
                <span className="text-[10px] font-bold text-ink-muted">
                  Transit Vehicle
                </span>
                <span className="text-sm sm:text-base font-bold text-ink capitalize flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-brand-500" />
                  {route.vehicleType}
                </span>
                <span className="text-[10px] text-ink-muted">Corridor fleet</span>
              </div>
            </div>
          </section>

          {/* 3 · Route Confirmation Section (Help Other Commuters) ─────────── */}
          <section
            aria-labelledby="confirm-route-section-heading"
            className="bg-white rounded-2xl p-5 border border-neutral-200/80 shadow-xs flex flex-col gap-3.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-brand-700">
                  Community Reliability
                </span>
                <h2 id="confirm-route-section-heading" className="text-base font-bold text-ink m-0">
                  Help other commuters
                </h2>
                <p className="text-xs text-ink-muted m-0 leading-relaxed">
                  Did you use this route recently? Confirm the fare and your experience to keep corridor information accurate.
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-brand-700/10 flex items-center justify-center text-brand-700 shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>

            <div className="pt-1">
              {isSessionConfirmed ? (
                <div className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-brand-50 border border-brand-500/30 text-brand-600 text-xs font-bold w-full select-none">
                  <CheckCircle2 className="w-4 h-4 text-brand-500" />
                  <span>Route Confirmed ✓</span>
                </div>
              ) : (
                <PrimaryButton
                  id="open-confirm-route-modal-btn"
                  onClick={requireLogin(() => setIsConfirmModalOpen(true))}
                  width="full"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Yes, I used this route</span>
                </PrimaryButton>
              )}
            </div>
          </section>

          {/* 4 · Step-by-Step Waypoints Corridor Timeline ────────────────── */}
          <section
            aria-labelledby="waypoints-heading"
            className="bg-white rounded-2xl p-5 border border-neutral-200/80 shadow-xs flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <h2 id="waypoints-heading" className="text-sm font-bold text-ink-muted m-0">
                Boarding & Drop-Off Guidance
              </h2>
              <span className="text-[10px] font-semibold bg-surface px-2 py-0.5 rounded text-ink-soft">
                Step-by-Step
              </span>
            </div>

            <div className="flex flex-col gap-0 relative pl-2 pt-1">
              {/* Waypoint 1: Boarding Point */}
              <div className="flex items-start gap-3 pb-5 relative">
                <div className="flex flex-col items-center">
                  <div className="w-7 h-7 rounded-full bg-brand-700 text-brand-100 flex items-center justify-center text-xs font-bold shrink-0 shadow-xs">
                    1
                  </div>
                  <div className="w-0.5 flex-1 bg-brand-700/30 my-1 min-h-6" />
                </div>
                <div className="flex flex-col pt-0.5">
                  <span className="text-[11px] font-bold text-brand-700">
                    Boarding Point
                  </span>
                  <span className="text-sm sm:text-base font-bold text-ink">
                    {boardingName}
                  </span>
                  <span className="text-xs text-ink-muted">
                    Catch {route.vehicleType} here towards {destName}
                  </span>
                </div>
              </div>

              {/* Waypoint 2: Transfer Point (Optional) */}
              {transferName && (
                <div className="flex items-start gap-3 pb-5 relative">
                  <div className="flex flex-col items-center">
                    <div className="w-7 h-7 rounded-full bg-brand-600 text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-xs">
                      2
                    </div>
                    <div className="w-0.5 flex-1 bg-neutral-300 my-1 min-h-6" />
                  </div>
                  <div className="flex flex-col pt-0.5">
                    <span className="text-[11px] font-bold text-brand-700">
                      Transfer Junction
                    </span>
                    <span className="text-sm sm:text-base font-bold text-ink">
                      {transferName}
                    </span>
                    <span className="text-xs text-ink-muted">
                      Corridor connection / interchange point
                    </span>
                  </div>
                </div>
              )}

              {/* Waypoint 3: Drop-Off Point */}
              <div className="flex items-start gap-3 relative">
                <div className="flex flex-col items-center">
                  <div className="w-7 h-7 rounded-full bg-ink text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-xs">
                    {transferName ? "3" : "2"}
                  </div>
                </div>
                <div className="flex flex-col pt-0.5">
                  <span className="text-[11px] font-bold text-ink-muted">
                    Drop-Off / Final Stop
                  </span>
                  <span className="text-sm sm:text-base font-bold text-ink">
                    {dropOffName}
                  </span>
                  <span className="text-xs text-ink-muted">
                    Destination bus stop & terminal area
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* 5 · Nearby Essentials (Live Google Places + Live Corridor Vendors, Capped to 6) ──── */}
          <NearbyEssentialsSection
            places={liveNearbyPlaces}
            isLoading={coords.isResolving || (hasCoords && isNearbyLoading)}
            isError={isNearbyError}
            onRetry={() => void refetchNearby()}
            emptyMessage={
              hasCoords ? undefined : "Nearby essentials are unavailable because this route's location couldn't be determined."
            }
            destName={destName}
            maxItems={6}
            onViewAll={(activeFilter) =>
              navigate(`/routes/${routeIdToTrack}/nearby-essentials`, {
                state: { activeFilter },
              })
            }
          />


          {/* 6 · Action Buttons ───────────────────────────────────────── */}
          <section className="flex flex-col sm:flex-row gap-3 pt-3">
            <PrimaryButton
              id="share-trip-btn"
              onClick={requireLogin(() => navigate("/share", {
                state: {
                  origin: originName,
                  destination: destName,
                  fare: formatFareRange(route.fareLow, route.fareHigh),
                  routeId: route._id,
                }
              }))}
              width="full"
            >
              <Share2 className="w-4 h-4" />
              <span>Share Trip</span>
            </PrimaryButton>

            <SecondaryButton
              id="view-all-network-btn"
              onClick={() => navigate("/routes")}
              width="full"
            >
              Back to Route Network
            </SecondaryButton>
          </section>

          {/* 7 · Community Issue Reporting (P0) ────────────────────────── */}
          <div className="flex justify-center pt-2 pb-1">
            <button
              type="button"
              id="report-route-issue-btn"
              onClick={requireLogin(() => setIsReportModalOpen(true))}
              className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-danger transition-colors py-1.5 px-3 rounded-lg hover:bg-danger/5 cursor-pointer font-medium"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Report an issue with this route corridor</span>
            </button>
          </div>
        </div>
      </main>

      {/* Confirm Route Experience Modal */}
      <ConfirmRouteModal
        isOpen={showConfirmModal && Boolean(routeIdToTrack)}
        onClose={closeConfirmModal}
        routeId={routeIdToTrack || ""}
        originName={originName}
        destName={destName}
        initialFare={calculatedInitialFare}
        onSuccess={(response) => {
          if (routeIdToTrack && response?.route) {
            queryClient.setQueryData<Route | null>(
              ROUTE_QUERY_KEYS.detail(routeIdToTrack),
              (oldRoute) => {
                if (!oldRoute) return null;
                return normalizeRoute({
                  ...oldRoute,
                  ...response.route,
                });
              }
            );
            // Invalidate every route query (all, search results, details)
            queryClient.invalidateQueries({ queryKey: ["routes"] });
            recordSessionConfirmed(routeIdToTrack);
            setConfirmedRouteId(routeIdToTrack);
          }
          showToast("Thank you! Your confirmation helps improve this route's reliability.", 4000);
        }}
      />

      {/* Report Route Issue Modal */}
      <ReportRouteModal
        isOpen={isReportModalOpen && Boolean(routeIdToTrack)}
        onClose={() => setIsReportModalOpen(false)}
        routeId={routeIdToTrack || ""}
        originName={originName}
        destName={destName}
        onSuccess={() => {
          showToast("Report submitted. Thank you for keeping transit info accurate!", 4000);
        }}
      />

      {/* Floating Toast Notification */}
      <Toast message={toastMessage} />
    </div>
  );
};

export default RouteDetails;


