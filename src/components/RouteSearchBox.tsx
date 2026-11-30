import { useState, useEffect, useRef } from "react";
import { Search, MapPin, X, Loader2, ArrowRight, Navigation } from "lucide-react";
import {
  searchPlaces,
  getPlaceDetails,
  resolveCoordinates,
  reverseGeocode,
} from "../services/locations";
import type { LocationPlace } from "../types/routes";
import type { LocationSearchResult } from "../services/locations";

export interface RouteSearchBoxProps {
  initialOrigin?: LocationPlace | null;
  initialDestination?: LocationPlace | null;
  onSearch: (origin: LocationPlace, destination: LocationPlace) => void;
  variant?: "card" | "compact";
  className?: string;
}

/**
 * RouteSearchBox
 *
 * Reusable two-input search component with:
 * - Live Google Places location autocomplete via `/api/places/autocomplete`.
 * - Automatic coordinate resolution via `getPlaceDetails` (`/api/places/details/:id`).
 * - "Use Current Location" (GPS) support via HTML5 Geolocation API.
 * - Validation of verified coordinates before executing geospatial route search.
 */
/**
 * Debounced Places autocomplete. Responses for a query that is no longer current
 * are ignored (cancelled flag + query match), so stale results never overwrite
 * newer ones.
 */
function usePlaceAutocomplete(input: string, enabled: boolean) {
  const query = input.trim();
  const active = enabled && query.length >= 2;
  const [result, setResult] = useState<{ query: string; places: LocationSearchResult[] } | null>(
    null
  );

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const places = await searchPlaces(query);
      if (!cancelled) setResult({ query, places });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, active]);

  const isFresh = active && result?.query === query;
  return {
    suggestions: isFresh && result ? result.places : [],
    isLoading: active && !isFresh,
  };
}

export const RouteSearchBox = ({
  initialOrigin = null,
  initialDestination = null,
  onSearch,
  variant = "card",
  className = "",
}: RouteSearchBoxProps) => {
  // ── Origin state ─────────────────────────────────────────────────────────────
  const [originInput, setOriginInput] = useState(initialOrigin?.name ?? "");
  const [selectedOrigin, setSelectedOrigin] = useState<LocationPlace | null>(
    initialOrigin
  );
  const [isGpsLoading, setIsGpsLoading] = useState(false);
  const [showOriginDropdown, setShowOriginDropdown] = useState(false);
  const [isResolvingOrigin, setIsResolvingOrigin] = useState(false);

  // ── Destination state ────────────────────────────────────────────────────────
  const [destInput, setDestInput] = useState(initialDestination?.name ?? "");
  const [selectedDest, setSelectedDest] = useState<LocationPlace | null>(
    initialDestination
  );
  const [showDestDropdown, setShowDestDropdown] = useState(false);
  const [isResolvingDest, setIsResolvingDest] = useState(false);

  // ── Submit / error state ─────────────────────────────────────────────────────
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const originBoxRef = useRef<HTMLDivElement>(null);
  const destBoxRef = useRef<HTMLDivElement>(null);
  // Sequence numbers so a slow place-details lookup can't overwrite a newer selection
  const originSeqRef = useRef(0);
  const destSeqRef = useRef(0);

  // Sync with initial props when they change (adjust state during render)
  const [prevInitialOrigin, setPrevInitialOrigin] = useState(initialOrigin);
  if (initialOrigin !== prevInitialOrigin) {
    setPrevInitialOrigin(initialOrigin);
    if (initialOrigin) {
      setOriginInput(initialOrigin.name);
      setSelectedOrigin(initialOrigin);
      setShowOriginDropdown(false);
    }
  }

  const [prevInitialDest, setPrevInitialDest] = useState(initialDestination);
  if (initialDestination !== prevInitialDest) {
    setPrevInitialDest(initialDestination);
    if (initialDestination) {
      setDestInput(initialDestination.name);
      setSelectedDest(initialDestination);
      setShowDestDropdown(false);
    }
  }

  // Autocomplete only while the text isn't an already-selected place
  const { suggestions: originSuggestions, isLoading: isOriginLoading } = usePlaceAutocomplete(
    originInput,
    selectedOrigin?.name !== originInput
  );
  const { suggestions: destSuggestions, isLoading: isDestLoading } = usePlaceAutocomplete(
    destInput,
    selectedDest?.name !== destInput
  );

  // Click outside listener to close dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        originBoxRef.current &&
        !originBoxRef.current.contains(event.target as Node)
      ) {
        setShowOriginDropdown(false);
      }
      if (
        destBoxRef.current &&
        !destBoxRef.current.contains(event.target as Node)
      ) {
        setShowDestDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // GPS Current Location Handler
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setValidationError("Geolocation is not supported by your browser.");
      return;
    }

    setIsGpsLoading(true);
    setValidationError(null);
    const seq = ++originSeqRef.current;

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const latitude = pos.coords.latitude;
        const longitude = pos.coords.longitude;
        let loc: LocationPlace = {
          name: "Current Location",
          latitude,
          longitude,
        };

        try {
          const geocoded = await reverseGeocode(latitude, longitude);
          if (geocoded && geocoded.name) {
            loc = {
              placeId: geocoded.placeId || undefined,
              name: geocoded.name || geocoded.formattedAddress || "Current Location",
              address: geocoded.formattedAddress || undefined,
              latitude: geocoded.latitude ?? latitude,
              longitude: geocoded.longitude ?? longitude,
            };
          }
          // else: Option 1 — silent coordinate fallback
        } catch {
          // Option 1: Silent coordinate fallback
        } finally {
          // Ignore if the user picked/typed something else meanwhile
          if (seq === originSeqRef.current) {
            setSelectedOrigin(loc);
            setOriginInput(loc.name);
            setShowOriginDropdown(false);
          }
          setIsGpsLoading(false);
        }
      },
      (err) => {
        setIsGpsLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setValidationError("Location access was denied. Please select a starting location from the list.");
        } else {
          setValidationError("Could not determine your current location. Please search for a location.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  /** Resolves coordinates for an autocomplete pick (details first, then name lookup). */
  const resolvePlace = async (place: LocationSearchResult): Promise<LocationPlace> => {
    let lat = place.location.latitude ?? undefined;
    let lng = place.location.longitude ?? undefined;

    if ((lat === undefined || lng === undefined) && place.placeId) {
      const details = await getPlaceDetails(place.placeId);
      if (details) {
        lat = details.lat;
        lng = details.lng;
      } else {
        const coords = await resolveCoordinates(place.name);
        if (coords) {
          lat = coords.lat;
          lng = coords.lng;
        }
      }
    }

    return {
      placeId: place.placeId,
      name: place.name,
      address: place.address,
      latitude: lat,
      longitude: lng,
    };
  };

  // Select Place handler with coordinate resolution
  const handleSelectOrigin = async (place: LocationSearchResult) => {
    const seq = ++originSeqRef.current;
    setShowOriginDropdown(false);
    setValidationError(null);
    setOriginInput(place.name);
    // Mark as selected immediately (without coords) so autocomplete/dropdown stay closed
    setSelectedOrigin({ placeId: place.placeId, name: place.name, address: place.address });
    setIsResolvingOrigin(true);
    try {
      const loc = await resolvePlace(place);
      if (seq === originSeqRef.current) setSelectedOrigin(loc);
    } finally {
      if (seq === originSeqRef.current) setIsResolvingOrigin(false);
    }
  };

  const handleSelectDest = async (place: LocationSearchResult) => {
    const seq = ++destSeqRef.current;
    setShowDestDropdown(false);
    setValidationError(null);
    setDestInput(place.name);
    setSelectedDest({ placeId: place.placeId, name: place.name, address: place.address });
    setIsResolvingDest(true);
    try {
      const loc = await resolvePlace(place);
      if (seq === destSeqRef.current) setSelectedDest(loc);
    } finally {
      if (seq === destSeqRef.current) setIsResolvingDest(false);
    }
  };

  const isBusy = isSubmitting || isResolvingOrigin || isResolvingDest || isGpsLoading;

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Don't submit while place details are still resolving or a submit is in flight
    if (isBusy) return;
    setValidationError(null);

    let originToSubmit = selectedOrigin;
    let destToSubmit = selectedDest;

    if (!originToSubmit || originToSubmit.name !== originInput) {
      if (!originInput.trim()) {
        setValidationError("Please enter or select a starting location.");
        return;
      }
      originToSubmit = { name: originInput.trim() };
    }
    if (!destToSubmit || destToSubmit.name !== destInput) {
      if (!destInput.trim()) {
        setValidationError("Please enter or select a destination.");
        return;
      }
      destToSubmit = { name: destInput.trim() };
    }

    setIsSubmitting(true);
    try {
      // Ensure both have valid coordinates (typed text without picking a suggestion)
      if (originToSubmit.latitude === undefined || originToSubmit.longitude === undefined) {
        const coords = await resolveCoordinates(originToSubmit.name);
        if (!coords) {
          setValidationError(
            `We couldn't find "${originToSubmit.name}". Please pick a starting location from the suggestions.`
          );
          return;
        }
        originToSubmit = { ...originToSubmit, latitude: coords.lat, longitude: coords.lng };
        setSelectedOrigin(originToSubmit);
      }

      if (destToSubmit.latitude === undefined || destToSubmit.longitude === undefined) {
        const coords = await resolveCoordinates(destToSubmit.name);
        if (!coords) {
          setValidationError(
            `We couldn't find "${destToSubmit.name}". Please pick a destination from the suggestions.`
          );
          return;
        }
        destToSubmit = { ...destToSubmit, latitude: coords.lat, longitude: coords.lng };
        setSelectedDest(destToSubmit);
      }

      onSearch(originToSubmit, destToSubmit);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isCompact = variant === "compact";

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative flex flex-col gap-3 ${
        isCompact
          ? "bg-white p-3 sm:p-4 rounded-2xl border border-gray-200 shadow-xs"
          : "bg-white p-3 sm:p-4 rounded-[24px]"
      } ${className}`}
    >
      {/* Validation Error Banner */}
      {validationError && (
        <div
          role="alert"
          className="p-2.5 rounded-xl bg-red-50 border border-red-200/60 text-red-600 text-xs font-medium animate-in fade-in duration-150"
        >
          {validationError}
        </div>
      )}

      {/* ── Input 1: Origin (From) ────────────────────────────────────────── */}
      <div ref={originBoxRef} className="relative flex flex-col">
        <div className="flex items-center justify-between mb-1 px-1">
          <label
            htmlFor="search-origin-input"
            className="text-[11px] font-bold text-ink-muted"
          >
            From
          </label>
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={isGpsLoading}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:text-brand-700 transition-colors disabled:opacity-50 cursor-pointer"
            aria-label="Use current GPS location"
          >
            {isGpsLoading ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Navigation className="w-3 h-3" />
            )}
            <span>Use my location</span>
          </button>
        </div>

        <div className="relative flex items-center">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none">
            {isOriginLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-brand-500" />
            ) : (
              <MapPin className="w-4 h-4 text-brand-700" />
            )}
          </span>
          <input
            id="search-origin-input"
            type="text"
            value={originInput}
            onChange={(e) => {
              originSeqRef.current++;
              setIsResolvingOrigin(false);
              setOriginInput(e.target.value);
              setSelectedOrigin(null);
              setShowOriginDropdown(true);
              setValidationError(null);
            }}
            onFocus={() => {
              if (originSuggestions.length > 0) setShowOriginDropdown(true);
            }}
            placeholder="Where are you starting?"
            autoComplete="off"
            className="w-full h-11 pl-10 pr-9 rounded-xl bg-surface border border-transparent focus:border-brand-500/40 focus:bg-white text-sm text-ink placeholder:text-ink-muted outline-none transition-all"
          />
          {originInput && (
            <button
              type="button"
              onClick={() => {
                originSeqRef.current++;
                setIsResolvingOrigin(false);
                setOriginInput("");
                setSelectedOrigin(null);
                setShowOriginDropdown(false);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 rounded-full"
              aria-label="Clear origin input"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Origin Autocomplete Suggestions Dropdown */}
        {showOriginDropdown && originSuggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white rounded-2xl shadow-xl border border-black/10 overflow-hidden max-h-60 overflow-y-auto animate-in fade-in zoom-in-95 duration-100 divide-y divide-neutral-100">
            {originSuggestions.map((place) => (
              <button
                key={place.placeId}
                type="button"
                onClick={() => handleSelectOrigin(place)}
                className="w-full px-4 py-3 text-left hover:bg-surface flex items-start gap-2.5 transition-colors"
              >
                <MapPin className="w-4 h-4 text-brand-700 shrink-0 mt-0.5" />
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-bold text-ink truncate">
                    {place.name}
                  </span>
                  <span className="text-[11px] text-ink-muted truncate">
                    {place.address}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Input 2: Destination (To) ─────────────────────────────────────── */}
      <div ref={destBoxRef} className="relative flex flex-col">
        <label
          htmlFor="search-destination-input"
          className="text-[11px] font-bold text-ink-muted mb-1 px-1"
        >
          To
        </label>
        <div className="relative flex items-center">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none">
            {isDestLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-brand-500" />
            ) : (
              <Search className="w-4 h-4 text-brand-700" />
            )}
          </span>
          <input
            id="search-destination-input"
            type="text"
            value={destInput}
            onChange={(e) => {
              destSeqRef.current++;
              setIsResolvingDest(false);
              setDestInput(e.target.value);
              setSelectedDest(null);
              setShowDestDropdown(true);
              setValidationError(null);
            }}
            onFocus={() => {
              if (destSuggestions.length > 0) setShowDestDropdown(true);
            }}
            placeholder="Where are you going?"
            autoComplete="off"
            className="w-full h-11 pl-10 pr-9 rounded-xl bg-surface border border-transparent focus:border-brand-600 focus:bg-white text-sm text-ink placeholder:text-ink-muted outline-none transition-all"
          />
          {destInput && (
            <button
              type="button"
              onClick={() => {
                destSeqRef.current++;
                setIsResolvingDest(false);
                setDestInput("");
                setSelectedDest(null);
                setShowDestDropdown(false);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 rounded-full"
              aria-label="Clear destination input"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Destination Autocomplete Suggestions Dropdown */}
        {showDestDropdown && destSuggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white rounded-2xl shadow-xl border border-black/10 overflow-hidden max-h-60 overflow-y-auto animate-in fade-in zoom-in-95 duration-100 divide-y divide-neutral-100">
            {destSuggestions.map((place) => (
              <button
                key={place.placeId}
                type="button"
                onClick={() => handleSelectDest(place)}
                className="w-full px-4 py-3 text-left hover:bg-surface flex items-start gap-2.5 transition-colors"
              >
                <MapPin className="w-4 h-4 text-brand-700 shrink-0 mt-0.5" />
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-bold text-ink truncate">
                    {place.name}
                  </span>
                  <span className="text-[11px] text-ink-muted truncate">
                    {place.address}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Submit Action ─────────────────────────────────────────────────── */}
      <button
        type="submit"
        id="search-routes-submit-btn"
        disabled={isBusy}
        className="mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink text-[15px] font-medium text-white transition-[transform,background-color] hover:bg-black active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isBusy && !isGpsLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : null}
        <span>{isBusy && !isGpsLoading ? "Locating…" : "Find routes"}</span>
        {!(isBusy && !isGpsLoading) && <ArrowRight className="w-4 h-4" />}
      </button>
    </form>
  );
};

export default RouteSearchBox;

