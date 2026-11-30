import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  X,
  Store,
  MapPin,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";

import { getListingById, getListingCoords } from "../services/listings";
import ListingReviewsSection from "./ListingReviewsSection";


interface ListingDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  listingId: string | null;
  userCoords?: { lat: number; lng: number };
  children?: React.ReactNode; // Slot for Step 6 Reviews & Ratings
}

export const ListingDetailModal: React.FC<ListingDetailModalProps> = ({
  isOpen,
  onClose,
  listingId,
  userCoords,
  children,
}) => {
  // Photo index is scoped to the listing it was set for, so it resets to 0
  // whenever listingId changes (no effect needed).
  const [photoState, setPhotoState] = useState<{ id: string | null; idx: number }>({
    id: listingId,
    idx: 0,
  });
  const rawPhotoIdx = photoState.id === listingId ? photoState.idx : 0;
  const setActivePhotoIdx = (update: (prev: number) => number) =>
    setPhotoState((prev) => ({
      id: listingId,
      idx: update(prev.id === listingId ? prev.idx : 0),
    }));

  // ── Step 5: Live Query calls GET /api/listings/:listingId ─────────────────
  // Automatically triggers backend view tracking deduplication over 30 mins.
  // Coordinates are deliberately NOT part of the query key — GPS jitter must
  // not refetch (and log another view). They're rounded to ~100m (3 dp).
  const {
    data: listingData,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["listing-detail", listingId],
    queryFn: () =>
      getListingById(
        listingId!,
        userCoords
          ? {
              lat: Math.round(userCoords.lat * 1000) / 1000,
              lng: Math.round(userCoords.lng * 1000) / 1000,
            }
          : undefined
      ),
    enabled: Boolean(isOpen && listingId),
    staleTime: 5 * 60 * 1000,
  });

  if (!isOpen || !listingId) return null;

  const listing = listingData?.listing;
  const photos = listing?.photoUrls || [];
  const activePhotoIdx = photos.length > 0 ? Math.min(rawPhotoIdx, photos.length - 1) : 0;
  const listingCoords = getListingCoords(listing?.location);
  const errorMessage = (() => {
    const data = (error as { response?: { data?: { message?: unknown } } } | null)?.response?.data;
    return typeof data?.message === "string" ? data.message : null;
  })();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="listing-detail-title"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-3xl sm:rounded-2xl max-w-lg w-full shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-black/10 animate-in slide-in-from-bottom-5 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-black/5 shrink-0 bg-white sticky top-0 z-20">
          <div className="flex items-center gap-3">
            {listing?.photoUrls?.[0] || listing?.profilePicture || listing?.vendorAvatar ? (
              <div className="w-10 h-10 rounded-xl overflow-hidden border border-black/5 shrink-0 bg-neutral-100 flex items-center justify-center">
                <img
                  src={
                    listing.photoUrls?.[0] ||
                    listing.profilePicture ||
                    listing.vendorAvatar ||
                    ""
                  }
                  alt={listing.businessName || "Vendor"}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-xl bg-brand-700/10 flex items-center justify-center text-brand-700 shrink-0">
                <Store className="w-5 h-5" />
              </div>
            )}
            <div>
              <h3
                id="listing-detail-title"
                className="text-base font-bold text-ink m-0"
              >
                {listing?.businessName || "Vendor Details"}
              </h3>
              <p className="text-xs text-ink-muted m-0 mt-0.5">
                {listing?.category || "Corridor Merchant"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface flex items-center justify-center text-ink-soft hover:text-ink hover:bg-line transition-colors cursor-pointer"
            aria-label="Close details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex flex-col gap-5">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-neutral-400">
              <Loader2 className="w-8 h-8 animate-spin text-brand-700" />
              <span className="text-xs">Loading vendor details...</span>
            </div>
          ) : isError ? (
            <div className="bg-danger-50 text-danger text-xs font-semibold p-4 rounded-xl flex items-center gap-2 border border-danger/20">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>
                {errorMessage || "Unable to load vendor listing details."}
              </span>
            </div>
          ) : listing ? (
            <>
              {/* Photo Gallery */}
              {photos.length > 0 ? (
                <div className="relative w-full h-48 sm:h-56 rounded-2xl overflow-hidden bg-neutral-100 group">
                  <img
                    src={photos[activePhotoIdx]}
                    alt={`${listing.businessName} photo ${activePhotoIdx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {photos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActivePhotoIdx((prev) =>
                            prev === 0 ? photos.length - 1 : prev - 1
                          )
                        }
                        className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 transition-colors"
                        aria-label="Previous photo"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActivePhotoIdx((prev) =>
                            prev === photos.length - 1 ? 0 : prev + 1
                          )
                        }
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 transition-colors"
                        aria-label="Next photo"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/40">
                        {photos.map((_, idx) => (
                          <span
                            key={idx}
                            className={`w-1.5 h-1.5 rounded-full transition-all ${
                              activePhotoIdx === idx
                                ? "bg-white w-3"
                                : "bg-white/50"
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="w-full h-32 rounded-2xl bg-brand-700/5 border border-brand-700/10 flex flex-col items-center justify-center text-brand-700 gap-1.5">
                  <Store className="w-8 h-8 opacity-70" />
                  <span className="text-xs font-medium opacity-80">
                    Verified Corridor Merchant
                  </span>
                </div>
              )}

              {/* Description & Details */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-ink">
                    About this business
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-700 bg-brand-100/30 px-2 py-0.5 rounded-full">
                    <Sparkles className="w-3 h-3" />
                    Live Corridor Vendor
                  </span>
                </div>
                <p className="text-xs text-ink-soft leading-relaxed whitespace-pre-line m-0">
                  {listing.description}
                </p>
              </div>

              {/* Location Coordinates Badge */}
              {listingCoords && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-surface text-ink-soft text-xs">
                  <MapPin className="w-4 h-4 text-brand-700 shrink-0" />
                  <span className="truncate">
                    GPS: {listingCoords.lat.toFixed(4)},{" "}
                    {listingCoords.lng.toFixed(4)}
                  </span>
                </div>
              )}

              {/* Step 6 Reviews & Ratings Component */}
              <ListingReviewsSection listingId={listing._id} />

              {children}
            </>
          ) : null}

        </div>
      </div>
    </div>
  );
};

export default ListingDetailModal;
