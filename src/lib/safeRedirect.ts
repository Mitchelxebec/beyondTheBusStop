/**
 * Validate a post-login return path taken from the URL or router state.
 *
 * Only same-origin, app-relative paths are allowed: the value must start with
 * a single "/" (not "//" or "/\", which browsers treat as protocol-relative),
 * contain no control characters or backslashes, and must not point back into
 * the /auth/ flow. Anything else returns `undefined` so callers fall back to
 * the role's home page.
 */
export function safeReturnPath(p: string | null | undefined): string | undefined {
  if (typeof p !== "string" || p.length === 0) return undefined;
  if (!p.startsWith("/")) return undefined;
  if (p.startsWith("//")) return undefined;
  // Backslashes are normalised to "/" by browsers ("/\evil.com" → "//evil.com")
  if (p.includes("\\")) return undefined;
  for (let i = 0; i < p.length; i++) {
    const c = p.charCodeAt(i);
    if (c <= 0x1f || c === 0x7f) return undefined; // control characters
  }

  // Final check: must resolve to our own origin
  let url: URL;
  try {
    url = new URL(p, window.location.origin);
  } catch {
    return undefined;
  }
  if (url.origin !== window.location.origin) return undefined;
  if (url.pathname === "/" || url.pathname === "/auth" || url.pathname.startsWith("/auth/")) {
    return undefined;
  }
  return url.pathname + url.search + url.hash;
}
