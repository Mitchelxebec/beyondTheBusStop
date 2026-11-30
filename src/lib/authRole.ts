import type { UserRole } from "../types/auth";

/**
 * Map a role string from the backend to the app's UserRole.
 * The API may use "vendor" for business accounts. Returns null when the value
 * isn't recognised so callers can fall back to a known role.
 */
export function toUserRole(raw: unknown): UserRole | null {
  if (typeof raw !== "string") return null;
  const r = raw.toLowerCase();
  if (r === "commuter") return "commuter";
  if (r === "business" || r === "vendor") return "business";
  return null;
}

/** Single login for every account type (role argument kept for older call sites). */
export const loginPathFor = (_role?: UserRole | null): string => "/auth/login";

export const registerPathFor = (role: UserRole | null | undefined): string =>
  role === "business" ? "/auth/vendor/register" : "/auth/commuter/register";

export const homePathFor = (role: UserRole | null | undefined): string =>
  role === "business" ? "/vendor/home" : "/home";
