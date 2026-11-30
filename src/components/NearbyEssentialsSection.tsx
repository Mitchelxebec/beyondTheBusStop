import React, { useState } from "react";
import {
  Shield,
  Hospital,
  MapPin,
  Store as VendorIcon,
  ShoppingBasket,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import type { NearbyPlace } from "../services/locations";
import ListingDetailModal from "./ListingDetailModal";


export type EssentialsCategoryFilter =
  | "all"
  | "hospital"
  | "police"
  | "market"
  | "vendor";

// ── Category Icon Mapper ───────────────────────────────────────────────────────
const PLACE_CATEGORY_ICON: Record<string, React.ReactNode> = {
  hospital: <Hospital className="w-4 h-4 text-danger" />,
  police: <Shield className="w-4 h-4 text-brand-700" />,
  market: <ShoppingBasket className="w-4 h-4 text-amber-700" />,
  vendor: <VendorIcon className="w-4 h-4 text-brand-700" />,
};

const PLACE_CATEGORY_BG: Record<string, string> = {
  hospital: "bg-danger-50",
  police: "bg-brand-50",
  market: "bg-amber-50",
  vendor: "bg-brand-100/25",
};

interface NearbyEssentialsSectionProps {
  places: NearbyPlace[];
  isLoading?: boolean;
  destName?: string;
  maxItems?: number;
  initialFilter?: EssentialsCategoryFilter;
  onViewAll?: (activeFilter: EssentialsCategoryFilter) => void;
  showHeader?: boolean;
  /** Show an error state (with optional Retry) instead of the list */
  isError?: boolean;
  onRetry?: () => void;
  /** Overrides the empty-state message (e.g. when coordinates are unavailable) */
  emptyMessage?: string;
}

export const NearbyEssentialsSection: React.FC<NearbyEssentialsSectionProps> = ({
  places,
  isLoading = false,
  destName = "",
  maxItems,
  initialFilter = "all",
  onViewAll,
  showHeader = true,
  isError = false,
  onRetry,
  emptyMessage,
}) => {
  const [activeCategoryFilter, setActiveCategoryFilter] =
    useState<EssentialsCategoryFilter>(initialFilter);
  const [selectedListingId, setSelectedListingId] = useState<string | null>(
    null
  );

  const filteredEssentials = places.filter((item) => {
    if (activeCategoryFilter === "all") return true;
    return item.category === activeCategoryFilter;
  });

  const displayedEssentials = maxItems
    ? filteredEssentials.slice(0, maxItems)
    : filteredEssentials;

  const hasMoreItems =
    Boolean(maxItems) && filteredEssentials.length > (maxItems ?? 0);

  return (
    <section
      aria-labelledby="nearby-essentials-heading"
      className="flex flex-col gap-3 pt-1"
    >
      {showHeader && (
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-brand-300">
              Safety & Surroundings
            </span>
            <h2
              id="nearby-essentials-heading"
              className="text-base sm:text-lg font-bold text-ink m-0"
            >
              Nearby Essentials Along Route
            </h2>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-surface text-ink-soft">
            {filteredEssentials.length} Found
          </span>
        </div>
      )}

      {/* Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: "all", label: "All Essentials" },
          { id: "hospital", label: "Hospitals", icon: Hospital },
          { id: "police", label: "Police Stations", icon: Shield },
          { id: "market", label: "Markets", icon: ShoppingBasket },
          { id: "vendor", label: "Listed Vendors", icon: VendorIcon },
        ].map((tab) => {
          const isActive = activeCategoryFilter === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setActiveCategoryFilter(tab.id as EssentialsCategoryFilter)
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all cursor-pointer ${
                isActive
                  ? "bg-brand-700 text-white shadow-xs"
                  : "bg-white text-ink-soft border border-neutral-200 hover:border-neutral-400"
              }`}
            >
              {Icon && <Icon className="w-3.5 h-3.5" />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Essentials Grid / Cards */}
      {isLoading ? (
        <div className="bg-white rounded-2xl p-6 text-center text-xs text-ink-muted border border-neutral-100">
          Finding hospitals, police stations, and essentials near {destName || "destination"}…
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="bg-white rounded-2xl p-6 text-center text-xs text-ink-muted border border-neutral-100 flex flex-col items-center gap-3"
        >
          <span>We couldn't load nearby essentials right now.</span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="px-4 py-2 rounded-xl border border-brand-700 text-brand-700 bg-white hover:bg-brand-800/5 text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          )}
        </div>
      ) : filteredEssentials.length === 0 ? (
        <div className="bg-white rounded-2xl p-6 text-center text-xs text-ink-muted border border-neutral-100">
          {emptyMessage || "No nearby locations found for this filter."}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {displayedEssentials.map((place) => {
            const cat = place.category || "vendor";
            const icon =
              PLACE_CATEGORY_ICON[cat] || (
                <MapPin className="w-4 h-4 text-ink-muted" />
              );
            const bg = PLACE_CATEGORY_BG[cat] || "bg-neutral-100";
            const isVendor = cat === "vendor";
            const openListing = () => setSelectedListingId(place.placeId);

            return (
              <article
                key={place.placeId}
                // Vendor cards open the listing modal — expose them as buttons
                {...(isVendor
                  ? {
                      role: "button",
                      tabIndex: 0,
                      "aria-label": `View ${place.name} listing`,
                      onClick: openListing,
                      onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          openListing();
                        }
                      },
                    }
                  : {})}
                className={`bg-white rounded-xl p-3.5 border border-neutral-100 shadow-xs flex items-start gap-3 transition-all ${
                  isVendor
                    ? "hover:border-brand-700/40 hover:shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-brand-700"
                    : "hover:border-neutral-300"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center shrink-0 overflow-hidden border border-black/5`}
                >
                  {isVendor && (place.imageUrl || place.profilePicture) ? (
                    <img
                      src={place.imageUrl || place.profilePicture || ""}
                      alt={place.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = "none";
                      }}
                    />
                  ) : (
                    icon
                  )}
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-ink truncate">
                      {place.name}
                    </span>
                    {isVendor && (
                      <span
                        className={`inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                          place.sponsored ? "bg-amber-100 text-amber-800" : "bg-brand-50 text-brand-700"
                        }`}
                      >
                        {place.sponsored ? "Sponsored" : "Vendor"}
                        <ExternalLink className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>

                  <span className="text-[11px] text-ink-muted truncate">
                    {place.address}
                  </span>

                  <div className="flex items-center gap-2 mt-1 text-[11px] font-medium text-ink-soft">
                    <span className="font-bold text-brand-700">
                      {place.distance} {place.distanceUnit || "km"} away
                    </span>
                    {place.rating && <span>• ⭐ {place.rating}</span>}
                    {place.openNow !== undefined &&
                      place.openNow !== null && (
                        <span
                          className={
                            place.openNow
                              ? "text-brand-600 font-semibold"
                              : "text-danger"
                          }
                        >
                          • {place.openNow ? "Open Now" : "Closed"}
                        </span>
                      )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* View All Button when capped */}
      {hasMoreItems && onViewAll && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            id="view-all-essentials-btn"
            onClick={() => onViewAll(activeCategoryFilter)}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl border border-brand-700 text-brand-700 bg-white hover:bg-brand-800/5 active:scale-95 transition-all text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
          >
            <span>View All {filteredEssentials.length} Essentials</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Live Listing Detail & View Tracking Modal */}
      <ListingDetailModal
        isOpen={Boolean(selectedListingId)}
        onClose={() => setSelectedListingId(null)}
        listingId={selectedListingId}
      />
    </section>
  );
};

export default NearbyEssentialsSection;

