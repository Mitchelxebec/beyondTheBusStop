/**
 * Saved routes.
 *
 * The account is the source of truth (GET/POST/DELETE /api/users/me/saved-routes),
 * so saves follow the user across devices. localStorage is kept as an instant,
 * offline-friendly copy: reads are synchronous, writes update it immediately and
 * then sync to the server in the background.
 */
import { api } from "../lib/axios";

/** Pulls the account's saved routes into the local copy. Call on login / page load. */
export async function syncSavedRoutesFromServer(userId?: string): Promise<string[]> {
  if (!userId) return getSavedRouteIds(userId);
  try {
    const { data } = await api.get<{ routes: Array<{ _id: string }> }>("/users/me/saved-routes");
    const serverIds = (data.routes ?? []).map((r) => r._id).filter(Boolean);
    // One-time migration: routes saved on this device before syncing existed
    const localOnly = getSavedRouteIds(userId).filter((id) => !serverIds.includes(id));
    await Promise.all(localOnly.map((id) => api.post(`/users/me/saved-routes/${encodeURIComponent(id)}`).catch(() => undefined)));
    const merged = [...localOnly, ...serverIds];
    localStorage.setItem(getSavedRoutesKey(userId), JSON.stringify(merged));
    return merged;
  } catch {
    return getSavedRouteIds(userId);
  }
}

export function getSavedRoutesKey(userId?: string): string {
  const cleanId = userId?.trim();
  return cleanId ? `btbs_saved_routes_${cleanId}` : "btbs_saved_routes_guest";
}

/**
 * Reads all saved route IDs for the specified user from localStorage.
 */
export function getSavedRouteIds(userId?: string): string[] {
  try {
    const key = getSavedRoutesKey(userId);
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .map((item) => (typeof item === "string" ? item : item?._id || item?.id))
        .filter((id): id is string => typeof id === "string" && id.length > 0);
    }
    return [];
  } catch (err) {
    console.warn("[savedRoutes] Error reading saved route IDs from localStorage:", err);
    return [];
  }
}

/**
 * Persists a route ID into the user's saved list in localStorage.
 */
export function saveRouteId(routeId: string, userId?: string): string[] {
  if (!routeId) return getSavedRouteIds(userId);
  try {
    const key = getSavedRoutesKey(userId);
    const existing = getSavedRouteIds(userId);
    if (!existing.includes(routeId)) {
      const updated = [routeId, ...existing];
      localStorage.setItem(key, JSON.stringify(updated));
      if (userId) api.post(`/users/me/saved-routes/${encodeURIComponent(routeId)}`).catch(() => undefined);
      return updated;
    }
    return existing;
  } catch (err) {
    console.warn("[savedRoutes] Error saving route ID to localStorage:", err);
    return getSavedRouteIds(userId);
  }
}

/**
 * Removes a route ID from the user's saved list in localStorage.
 */
export function removeRouteId(routeId: string, userId?: string): string[] {
  if (!routeId) return getSavedRouteIds(userId);
  try {
    const key = getSavedRoutesKey(userId);
    const existing = getSavedRouteIds(userId);
    const updated = existing.filter((id) => id !== routeId);
    localStorage.setItem(key, JSON.stringify(updated));
    if (userId) api.delete(`/users/me/saved-routes/${encodeURIComponent(routeId)}`).catch(() => undefined);
    return updated;
  } catch (err) {
    console.warn("[savedRoutes] Error removing route ID from localStorage:", err);
    return getSavedRouteIds(userId);
  }
}

/**
 * Checks if a given route ID is currently saved for the specified user.
 */
export function isRouteSaved(routeId?: string, userId?: string): boolean {
  if (!routeId) return false;
  const existing = getSavedRouteIds(userId);
  return existing.includes(routeId);
}
