import axios from "axios";
import { tokenStorage } from "./tokenStorage";
import { emitSessionExpired } from "./authEvents";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://btbs-backend.onrender.com/api";

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30_000,
  headers: { "Content-Type": "application/json" },
});

// Attach token on every request
api.interceptors.request.use((config) => {
  const token = tokenStorage.getToken();
  if (token) config.headers["Authorization"] = `Bearer ${token}`;
  return config;
});

// ── Offline fallback for public route data (PRD §9: degrade gracefully) ────
// Successful reads of public, non-personal data are kept in localStorage. If a
// later request fails because the phone has no signal, the last copy is
// served instead of an error, so recently searched routes and fares still show.
const OFFLINE_CACHEABLE = [/^\/routes(\/|\?|$)/, /^\/confirmations\/routes\//, /^\/safety-points/, /^\/listings(\?|$)/];
const OFFLINE_PREFIX = "btbs_offline:";
const OFFLINE_MAX_ENTRIES = 40;

const offlineKey = (config: { url?: string; params?: unknown }) =>
  OFFLINE_PREFIX + (config.url ?? "") + (config.params ? JSON.stringify(config.params) : "");

const isOfflineCacheable = (config: { method?: string; url?: string }) =>
  (config.method ?? "get").toLowerCase() === "get" && OFFLINE_CACHEABLE.some((re) => re.test(config.url ?? ""));

const rememberResponse = (key: string, data: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify({ at: Date.now(), data }));
    const keys = Object.keys(localStorage).filter((k) => k.startsWith(OFFLINE_PREFIX));
    if (keys.length > OFFLINE_MAX_ENTRIES) {
      keys
        .map((k) => [k, JSON.parse(localStorage.getItem(k) ?? "{}").at ?? 0] as const)
        .sort((a, b) => a[1] - b[1])
        .slice(0, keys.length - OFFLINE_MAX_ENTRIES)
        .forEach(([k]) => localStorage.removeItem(k));
    }
  } catch {
    /* storage full or unavailable */
  }
};

api.interceptors.response.use(
  (response) => {
    if (isOfflineCacheable(response.config)) rememberResponse(offlineKey(response.config), response.data);
    return response;
  },
  (error) => {
    const config = error?.config;
    // Only when there was no response at all (offline / timeout), never on 4xx/5xx
    if (config && !error.response && isOfflineCacheable(config)) {
      try {
        const cached = localStorage.getItem(offlineKey(config));
        if (cached) {
          const { data } = JSON.parse(cached);
          return Promise.resolve({ data, status: 200, statusText: "OK (offline copy)", headers: {}, config });
        }
      } catch {
        /* fall through to the normal error */
      }
    }
    return Promise.reject(error);
  }
);

// ── Friendly error messages ────────────────────────────────────────────────
const FRIENDLY: Record<number, string> = {
  400: "Something doesn't look right. Please check your details and try again.",
  401: "Your session has expired. Please log in again.",
  403: "You don't have permission to do that.",
  404: "We couldn't find what you were looking for. Please try again.",
  409: "An account with these details already exists.",
  422: "Some of the information you entered isn't valid. Please check and try again.",
  429: "Too many attempts. Please wait a moment before trying again.",
  500: "Something went wrong on our end. Please try again shortly.",
  503: "Service is temporarily unavailable. Please try again in a moment.",
};

// ── 401 handler ─────────────────────────────────────────────────────────────
// When the backend says the session is expired, clear local storage, tell
// AuthContext, and redirect to the role-appropriate login page so the user can
// get a fresh token. We do NOT show a dead toast and leave the user stranded.

// Pages that work without a session: never bounce these to login on a 401.
const isPublicPath = (path: string): boolean =>
  path === "/" ||
  path.startsWith("/auth/") ||
  path === "/onboarding" ||
  path.startsWith("/onboarding/") ||
  path.startsWith("/trip/");

function handleSessionExpired(): void {
  // No stored token means this request was anonymous: nothing to expire.
  if (!tokenStorage.getToken()) return;

  tokenStorage.clear();
  emitSessionExpired();

  const { pathname, search } = window.location;
  if (isPublicPath(pathname)) return;

  const loginPath = "/auth/login";

  // Preserve the page they were on so we can send them back after re-login
  window.location.href =
    `${loginPath}?session_expired=1&return=${encodeURIComponent(pathname + search)}`;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status: number | undefined = error?.response?.status;

    // Auto-handle session expiry — clear and redirect rather than showing a dead error
    if (status === 401) {
      handleSessionExpired();
    }

    // Prefer backend's own message, fall back to friendly map, then generic
    const backendMessage: string | undefined = error?.response?.data?.message;
    const message =
      backendMessage ||
      (status ? FRIENDLY[status] : undefined) ||
      "Something went wrong. Please try again.";

    const normalised = new Error(message) as Error & { status?: number };
    normalised.status = status;
    return Promise.reject(normalised);
  }
);
