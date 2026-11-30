import { useState, useCallback, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  Clock,
  MapPin,
  MapPinOff,
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import {
  BottomNavBar,
  SectionLabel,
  RouteCard,
  RouteSearchBox,
  NearbyEssentialsSection,
} from "../components";
import { useAuth } from "../contexts/AuthContext";
import { useRoutes } from "../hooks/useRoutes";
import { getMergedNearbyEssentials } from "../services/locations";
import type { LocationPlace } from "../types/routes";
import { buildSearchParams } from "../lib/search";
import { getSavedRouteIds } from "../services/savedRoutes";

// ─── localStorage helpers (recent searches — no backend endpoint for this) ──────

const RECENT_SEARCHES_KEY = "btbs_recent_searches";
const MAX_RECENT_SEARCHES = 5;

/** A recent search keeps the full origin/destination (place ids + coords) so it can be rerun. */
interface RecentSearch {
  label: string;
  origin?: LocationPlace;
  destination?: LocationPlace;
}

function isLocationPlace(value: unknown): value is LocationPlace {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as LocationPlace).name === "string"
  );
}

function loadRecentSearches(): RecentSearch[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .map((entry): RecentSearch | null => {
        // Legacy entries were plain "Origin → Destination" strings
        if (typeof entry === "string") return { label: entry };
        if (entry && typeof entry === "object" && typeof entry.label === "string") {
          return {
            label: entry.label,
            origin: isLocationPlace(entry.origin) ? entry.origin : undefined,
            destination: isLocationPlace(entry.destination) ? entry.destination : undefined,
          };
        }
        return null;
      })
      .filter((e): e is RecentSearch => e !== null);
  } catch {
    return [];
  }
}

function saveRecentSearch(search: RecentSearch): RecentSearch[] {
  const prev = loadRecentSearches();
  const updated = [search, ...prev.filter((q) => q.label !== search.label)].slice(
    0,
    MAX_RECENT_SEARCHES
  );
  try {
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
  return updated;
}

/** Empty / error / permission state card used on the home screen */
const StateCard = ({
  icon,
  title,
  body,
  onRetry,
  tone = "neutral",
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  onRetry?: () => void;
  tone?: "neutral" | "danger";
}) => (
  <div className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4">
    <span
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
        tone === "danger" ? "bg-danger-50 text-danger" : "bg-surface text-ink-soft"
      }`}
    >
      {icon}
    </span>
    <div className="min-w-0 flex-1">
      <p className="font-semibold text-ink">{title}</p>
      <p className="mt-0.5 text-sm text-ink-muted">{body}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-sm font-medium text-ink hover:border-ink-faint"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Try again
        </button>
      )}
    </div>
  </div>
);

// ─── Main Component ────────────────────────────────────────────────────────────

/**
 * CommuterHomeDashboard
 *
 * Figma node 178:248 — "Commuter Home Dashboard".
 * Shows quick routes, live nearby essentials based on user's current GPS location, and recent searches.
 */
const CommuterHomeDashboard = () => {
  const navigate = useNavigate();
  const { session } = useAuth();

  // Resolve display name from session (commuter = fullName, business = businessName)
  const userName =
    session?.user?.fullName ?? session?.user?.businessName ?? "there";

  // Time-of-day greeting
  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return `Good morning, ${userName}`;
    if (h < 17) return `Good afternoon, ${userName}`;
    return `Good evening, ${userName}`;
  })();

  // ── Search navigation ───────────────────────────────────────────────────────
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>(
    loadRecentSearches
  );

  const handleRouteSearch = (origin: LocationPlace, destination: LocationPlace) => {
    const label = `${origin.name} → ${destination.name}`;
    setRecentSearches(saveRecentSearch({ label, origin, destination }));

    const params = buildSearchParams(origin, destination);
    navigate(`/search?${params.toString()}`, {
      state: { origin, destination },
    });
  };

  const handleRecentClick = (search: RecentSearch) => {
    // Preferred: rerun with the stored origin/destination (place ids + coords)
    if (search.origin && search.destination) {
      handleRouteSearch(search.origin, search.destination);
      return;
    }
    // Legacy string entries: fall back to names only
    const query = search.label;
    if (query.includes("→")) {
      const [orig, dest] = query.split("→").map((s) => s.trim());
      navigate(
        `/search?originName=${encodeURIComponent(orig)}&destinationName=${encodeURIComponent(dest)}`
      );
    } else {
      navigate(`/search?destinationName=${encodeURIComponent(query)}`);
    }
  };

  // ── Data queries ────────────────────────────────────────────────────────────

  const {
    data: displayedRoutes = [],
    isLoading: routesLoading,
    isError: routesError,
  } = useRoutes();

  // ── Browser Geolocation State (Rule 6, 7, 8, 9) ────────────────────────────
  const [geoCoords, setGeoCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoState, setGeoState] = useState<"idle" | "requesting" | "denied" | "unavailable" | "ready">(
    () => (typeof navigator !== "undefined" && navigator.geolocation ? "requesting" : "unavailable")
  );
  const [isAllEssentialsExpanded, setIsAllEssentialsExpanded] = useState(false);

  // Only async callbacks update state here, so it is safe to start from an effect
  const startGeoRequest = useCallback(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setGeoState("ready");
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGeoState("denied");
        } else {
          setGeoState("unavailable");
        }
      },
      { timeout: 10000, enableHighAccuracy: false, maximumAge: 300000 }
    );
  }, []);

  // Retry handler (user action)
  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoState("unavailable");
      return;
    }
    setGeoState("requesting");
    startGeoRequest();
  }, [startGeoRequest]);

  useEffect(() => {
    if (navigator.geolocation) startGeoRequest();
  }, [startGeoRequest]);

  // ── Structurally Distinct React Query Key & Throttling Caching ──────────────
  // Precision rounded to 3 decimal places (~110m) to throttle minor GPS drift
  const roundedLat = geoCoords ? Math.round(geoCoords.lat * 1000) / 1000 : null;
  const roundedLng = geoCoords ? Math.round(geoCoords.lng * 1000) / 1000 : null;

  const {
    data: liveNearbyPlaces = [],
    isLoading: isNearbyLoading,
    isError: isNearbyError,
    refetch: refetchNearby,
  } = useQuery({
    queryKey: ["nearby-essentials", "dashboard", roundedLat, roundedLng],
    queryFn: () => getMergedNearbyEssentials(geoCoords!, geoCoords!),
    enabled: Boolean(geoCoords?.lat && geoCoords?.lng && geoState === "ready"),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 15 * 60 * 1000,    // 15 minutes
  });

  // Quick routes: the commuter's saved routes first, otherwise the routes
  // riders confirm most. Never the whole network.
  const savedIds = getSavedRouteIds(session?.user?._id || session?.user?.id);
  const quickRoutes = [...displayedRoutes]
    .sort(
      (a, b) =>
        Number(savedIds.includes(b._id)) - Number(savedIds.includes(a._id)) ||
        (b.totalConfirmations ?? 0) - (a.totalConfirmations ?? 0)
    )
    .slice(0, 4);

  const firstName = userName.split(" ")[0];

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <BottomNavBar />

      <main id="home-main" className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-20 sm:px-6 sm:pt-24 lg:px-8" aria-label="Home">
        {/* Greeting */}
        <section aria-labelledby="greeting-heading" className="stagger">
          <p className="text-sm font-medium text-ink-muted">{greeting.split(",")[0]}</p>
          <h1 id="greeting-heading" className="mt-1 text-[30px] font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
            Where to, {firstName}?
          </h1>
        </section>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start">
          {/* Left column */}
          <div className="flex min-w-0 flex-col gap-8">
            <section aria-label="Search for routes" className="rounded-[28px] bg-white p-2 shadow-[0_20px_50px_-30px_rgba(17,24,39,0.35)] ring-1 ring-line">
              <RouteSearchBox onSearch={handleRouteSearch} />
            </section>

            {recentSearches.length > 0 && (
              <section aria-labelledby="recent-searches-heading" className="flex flex-col gap-3">
                <SectionLabel variant="page">Recent searches</SectionLabel>
                <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
                  {recentSearches.map((search) => (
                    <button
                      key={search.label}
                      type="button"
                      onClick={() => handleRecentClick(search)}
                      className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink-faint"
                    >
                      <Clock className="h-4 w-4 text-ink-faint" aria-hidden="true" />
                      {search.label}
                    </button>
                  ))}
                </div>
              </section>
            )}

            <section aria-labelledby="routes-heading" className="flex flex-col gap-3">
              <SectionLabel
                variant="page"
                action={
                  <button
                    id="view-all-routes-btn"
                    onClick={() => navigate("/routes")}
                    className="text-sm font-medium text-ink-muted transition-colors hover:text-ink"
                  >
                    See all
                  </button>
                }
              >
                {savedIds.length > 0 ? "Your routes" : "Popular routes"}
              </SectionLabel>

              {routesLoading && (
                <div className="flex flex-col gap-2">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-[76px] animate-pulse rounded-2xl bg-white" />
                  ))}
                </div>
              )}

              {!routesLoading && routesError && (
                <StateCard icon={<AlertCircle className="h-5 w-5" />} tone="danger" title="Couldn't load routes" body="Check your connection and try again." />
              )}

              {!routesLoading && !routesError && quickRoutes.length === 0 && (
                <StateCard icon={<MapPin className="h-5 w-5" />} title="No routes yet" body="Search a trip above. If it's missing, you can add it for everyone." />
              )}

              <div className="flex flex-col gap-2">
                {quickRoutes.map((route) => (
                  <RouteCard key={route._id} route={route} onSelect={(r) => navigate(`/routes/${r._id || r.id}`)} />
                ))}
              </div>
            </section>
          </div>

          {/* Right column: around you */}
          <section aria-labelledby="nearby-essentials-heading" className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-24">
            <SectionLabel variant="page">Around you</SectionLabel>

            {geoState === "requesting" && (
              <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 text-sm text-ink-muted">
                <Loader2 className="h-4 w-4 animate-spin text-ink" />
                Finding hospitals, police and markets near you…
              </div>
            )}

            {geoState === "denied" && (
              <StateCard
                icon={<MapPinOff className="h-5 w-5" />}
                title="Location is off"
                body="Allow location for this site to see hospitals, police and markets near you."
                onRetry={requestLocation}
              />
            )}

            {geoState === "unavailable" && (
              <StateCard
                icon={<MapPin className="h-5 w-5" />}
                title="Can't find your location"
                body="Check that location services are on, then try again."
                onRetry={requestLocation}
              />
            )}

            {geoState === "ready" && isNearbyError && (
              <StateCard
                icon={<AlertCircle className="h-5 w-5" />}
                tone="danger"
                title="Couldn't load nearby places"
                body="Your connection may be slow. Try again in a moment."
                onRetry={() => refetchNearby()}
              />
            )}

            {geoState === "ready" && !isNearbyError && (
              <NearbyEssentialsSection
                places={liveNearbyPlaces}
                isLoading={isNearbyLoading}
                destName="your current area"
                maxItems={isAllEssentialsExpanded ? undefined : 4}
                showHeader={false}
                onViewAll={() => setIsAllEssentialsExpanded(true)}
              />
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default CommuterHomeDashboard;
