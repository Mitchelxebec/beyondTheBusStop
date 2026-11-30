import { api } from "../lib/axios";

// ─── Types — exact backend response shape ──────────────────────────────────────
// Source: BTBS-BACKEND/src/controllers/listing.controller.js:145-154 (getMyListings)
//         BTBS-BACKEND/src/models/listing.model.js (fields: businessId, description, location, photoUrls, timestamps)

export interface MyListing {
  _id: string;
  businessName: string;
  category: string;
  description: string;
  location: {
    lat: number;
    lng: number;
  };
  photoUrls: string[];
  vendorId: string;
  profilePicture?: string | null;
  vendorAvatar?: string | null;
  /** Boosted Placement is running: show first, clearly labelled */
  sponsored?: boolean;
  sponsoredLabel?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export type PublicListing = MyListing;

/**
 * Safely reads {lat, lng} from a listing's location. The typed shape is
 * { lat, lng }, but older/raw records may be missing a location or carry a
 * GeoJSON Point ({ type: "Point", coordinates: [lng, lat] }). Returns null
 * when no valid coordinates are present.
 */
export function getListingCoords(location: unknown): { lat: number; lng: number } | null {
  if (!location || typeof location !== "object") return null;
  const loc = location as {
    lat?: unknown;
    lng?: unknown;
    coordinates?: unknown;
  };
  if (typeof loc.lat === "number" && typeof loc.lng === "number" &&
      Number.isFinite(loc.lat) && Number.isFinite(loc.lng)) {
    return { lat: loc.lat, lng: loc.lng };
  }
  if (Array.isArray(loc.coordinates) && loc.coordinates.length >= 2) {
    const [lng, lat] = loc.coordinates as unknown[];
    if (typeof lat === "number" && typeof lng === "number" &&
        Number.isFinite(lat) && Number.isFinite(lng)) {
      return { lat, lng };
    }
  }
  return null;
}

export interface GetMyListingsResponse {
  success: boolean;
  listings: MyListing[];
}

export interface GetPublicListingsResponse {
  success: boolean;
  listings: PublicListing[];
}

/**
 * GET /api/listings/my
 * Returns all listings belonging to the authenticated vendor's business.
 * Auth: protect middleware (listing.routes.js:32-36).
 * Mounted: app.js:194 → /api/listings → /my.
 */
export async function getMyListings(): Promise<GetMyListingsResponse> {
  const { data } = await api.get<GetMyListingsResponse>("/listings/my");
  return data;
}

/**
 * GET /api/listings
 * Returns all public listings across all vendors.
 * Optional query params: lat, lng, radius (in km).
 * Mounted: app.js:194 → /api/listings.
 */
export async function getPublicListings(params?: {
  lat?: number;
  lng?: number;
  radius?: number;
}): Promise<GetPublicListingsResponse> {
  const { data } = await api.get<GetPublicListingsResponse>("/listings", {
    params,
  });
  return data;
}

export interface CreateListingPayload {
  description: string;
  location: {
    lat: number;
    lng: number;
  };
  photoUrls?: string[];
}

export interface CreateListingResponse {
  success: boolean;
  listing: MyListing;
}

/**
 * POST /api/listings/upload
 * Uploads up to 5 image files to Cloudinary via backend proxy.
 * Field name: "photos".
 * Auth: protect middleware (listing.routes.js:43-48).
 */
export async function uploadListingPhotos(files: File[]): Promise<string[]> {
  if (!files || files.length === 0) return [];
  const formData = new FormData();
  files.slice(0, 5).forEach((file) => {
    formData.append("photos", file);
  });

  const { data } = await api.post<{ success: boolean; urls?: string[]; message?: string }>(
    "/listings/upload",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  if (!data.success || !Array.isArray(data.urls) || data.urls.length === 0) {
    throw new Error(data.message || "Failed to upload photos. Please check your connection and try again.");
  }

  return data.urls;
}

/**
 * POST /api/listings
 * Creates a new listing with description, location coords, and photoUrls.
 * Auth: protect + requireActiveSubscription (listing.routes.js:24-29).
 */
export async function createListing(
  payload: CreateListingPayload
): Promise<CreateListingResponse> {
  const { data } = await api.post<CreateListingResponse>("/listings", payload);
  return data;
}

export interface UpdateListingPayload {
  description?: string;
  location?: {
    lat: number;
    lng: number;
  };
  photoUrls?: string[];
}

export interface UpdateListingResponse {
  success: boolean;
  message: string;
  listing: MyListing;
}

/**
 * PUT /api/listings/:listingId
 * Updates an existing listing owned by the authenticated business.
 * Auth: protect + requireActiveSubscription (listing.routes.js:51-56).
 */
export async function updateListing(
  listingId: string,
  payload: UpdateListingPayload
): Promise<UpdateListingResponse> {
  const { data } = await api.put<UpdateListingResponse>(
    `/listings/${encodeURIComponent(listingId)}`,
    payload
  );
  return data;
}

/**
 * DELETE /api/listings/:listingId
 * Deletes an existing listing owned by the authenticated business.
 * Auth: protect + requireActiveSubscription (listing.routes.js:59-64).
 */
export async function deleteListing(listingId: string): Promise<{ success: boolean; message: string }> {
  const { data } = await api.delete<{ success: boolean; message: string }>(
    `/listings/${encodeURIComponent(listingId)}`
  );
  return data;
}

export interface GetSingleListingResponse {
  success: boolean;
  listing: MyListing & {
    businessId?: {
      _id: string;
      businessName: string;
      category: string;
      ownerId: string;
      isPremium?: boolean;
      subscriptionStatus?: string;
    };
  };
}

/**
 * GET /api/listings/:listingId — public
 * Fetches a single listing and automatically registers a view event on the backend.
 * Optional lat/lng coordinates record the viewer's location.
 * Mounted: app.js:194 → /api/listings
 * Controller: BTBS-BACKEND/src/controllers/listing.controller.js:321-380
 */
export async function getListingById(
  listingId: string,
  coords?: { lat?: number; lng?: number }
): Promise<GetSingleListingResponse> {
  const { data } = await api.get<GetSingleListingResponse>(
    `/listings/${encodeURIComponent(listingId)}`,
    {
      params: coords,
    }
  );
  return data;
}


