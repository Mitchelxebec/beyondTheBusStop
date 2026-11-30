import type { LocationPlace } from "../types/routes";

/** Builds the /search query string for an origin/destination pair. */
export function buildSearchParams(origin: LocationPlace | undefined, destination: LocationPlace): URLSearchParams {
  const params = new URLSearchParams();
  if (origin) {
    if (origin.placeId) params.set("originPlaceId", origin.placeId);
    if (origin.name) params.set("originName", origin.name);
    if (origin.latitude !== undefined) params.set("originLat", String(origin.latitude));
    if (origin.longitude !== undefined) params.set("originLng", String(origin.longitude));
  }

  if (destination.placeId) params.set("destinationPlaceId", destination.placeId);
  if (destination.name) params.set("destinationName", destination.name);
  if (destination.latitude !== undefined) params.set("destinationLat", String(destination.latitude));
  if (destination.longitude !== undefined) params.set("destinationLng", String(destination.longitude));
  return params;
}
