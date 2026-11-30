/**
 * Tiny event bridge so non-React code (the axios 401 handler) can tell
 * AuthContext that the stored session has been cleared.
 */
const SESSION_EXPIRED_EVENT = "btbs:session-expired";

export function emitSessionExpired(): void {
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}

export function onSessionExpired(listener: () => void): () => void {
  window.addEventListener(SESSION_EXPIRED_EVENT, listener);
  return () => window.removeEventListener(SESSION_EXPIRED_EVENT, listener);
}
