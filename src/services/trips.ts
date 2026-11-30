import { api } from "../lib/axios";
import type {
  CreateTripResponse,
  GetTripResponse,
  StartTripResponse,
  EndTripResponse,
  ShareTripResponse,
  GetPublicTripResponse,
  UpdateLocationResponse,
  GetTripDirectionsResponse,
  Trip,
} from "../types/trips";

/** POST /trips — creates a trip from a routeId, generates shareToken automatically */
export async function createTrip(routeId: string): Promise<CreateTripResponse> {
  const { data } = await api.post<CreateTripResponse>("/trips", { routeId });
  return data;
}

/** GET /trips/:tripId — get own trip (auth required) */
export async function getTrip(tripId: string): Promise<GetTripResponse> {
  const { data } = await api.get<GetTripResponse>(`/trips/${encodeURIComponent(tripId)}`);
  return data;
}

/** PATCH /trips/:tripId/start — marks trip as active */
export async function startTrip(tripId: string): Promise<StartTripResponse> {
  const { data } = await api.patch<StartTripResponse>(`/trips/${encodeURIComponent(tripId)}/start`);
  return data;
}

/** PATCH /trips/:tripId/end — marks trip as completed */
export async function endTrip(tripId: string): Promise<EndTripResponse> {
  const { data } = await api.patch<EndTripResponse>(`/trips/${encodeURIComponent(tripId)}/end`);
  return data;
}

/** GET /trips/:tripId/share — returns shareToken, shareUrl, whatsappMessage */
export async function shareTrip(tripId: string): Promise<ShareTripResponse> {
  const { data } = await api.get<ShareTripResponse>(`/trips/${encodeURIComponent(tripId)}/share`);
  return data;
}

/** GET /trips/public/:shareToken — no auth required, for recipients */
export async function getPublicTrip(shareToken: string): Promise<GetPublicTripResponse> {
  const { data } = await api.get<GetPublicTripResponse>(`/trips/public/${encodeURIComponent(shareToken)}`);
  return data;
}

/** GET /trips/public/:shareToken/directions — returns route directions & polyline (no auth required) */
export async function getTripDirections(shareToken: string): Promise<GetTripDirectionsResponse> {
  const { data } = await api.get<GetTripDirectionsResponse>(`/trips/public/${encodeURIComponent(shareToken)}/directions`);
  return data;
}

/** PATCH /trips/:tripId/location — update live GPS while trip is active */
export async function updateTripLocation(
  tripId: string,
  latitude: number,
  longitude: number
): Promise<UpdateLocationResponse> {
  const { data } = await api.patch<UpdateLocationResponse>(`/trips/${encodeURIComponent(tripId)}/location`, {
    latitude,
    longitude,
  });
  return data;
}

// ─── Active trip persistence (sessionStorage) ──────────────────────────────────
// Lets the sender refresh / return to the Share Trip page and resume the live
// trip instead of accidentally creating a new one.

const ACTIVE_TRIP_KEY = "btbs_active_trip";

export interface StoredActiveTrip {
  tripId: string;
  shareToken: string;
  routeId?: string;
  shareUrl: string;
  whatsappMessage: string;
  origin?: string;
  destination?: string;
  fare?: string;
  trip?: Trip;
}

export function getStoredActiveTrip(): StoredActiveTrip | null {
  try {
    const raw = sessionStorage.getItem(ACTIVE_TRIP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredActiveTrip;
    return parsed && typeof parsed.tripId === "string" && typeof parsed.shareToken === "string"
      ? parsed
      : null;
  } catch {
    return null;
  }
}

export function storeActiveTrip(value: StoredActiveTrip): void {
  try {
    sessionStorage.setItem(ACTIVE_TRIP_KEY, JSON.stringify(value));
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

export function clearStoredActiveTrip(): void {
  try {
    sessionStorage.removeItem(ACTIVE_TRIP_KEY);
  } catch {
    // Ignore storage errors
  }
}
