import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useMemo,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { AuthSession, AuthUser, UserRole } from "../types/auth";
import { tokenStorage } from "../lib/tokenStorage";
import { onSessionExpired } from "../lib/authEvents";
import { disconnectSocket } from "../lib/socket";
import { disablePush, syncPushSubscription } from "../lib/push";

// Per-user client state that must not leak to the next person on this device.
const USER_SESSION_KEYS = ["btbs_active_trip", "btbs_confirmed_routes"];
// Who the per-user state above belongs to. Survives a session-expiry redirect
// so the same user can log back in and still end an in-progress trip.
const OWNER_KEY = "btbs_session_owner";

function readOwner(): string | null {
  try { return sessionStorage.getItem(OWNER_KEY); } catch { return null; }
}

function writeOwner(owner: string | null): void {
  try {
    if (owner) sessionStorage.setItem(OWNER_KEY, owner);
    else sessionStorage.removeItem(OWNER_KEY);
  } catch {
    /* storage unavailable */
  }
}

function clearUserClientState(): void {
  disconnectSocket();
  try {
    [...USER_SESSION_KEYS, OWNER_KEY].forEach((k) => sessionStorage.removeItem(k));
  } catch {
    /* storage unavailable */
  }
}

interface AuthContextType {
  session: AuthSession | null;
  isAuthenticated: boolean;
  setSession: (session: AuthSession) => void;
  clearSession: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function loadInitialSession(): AuthSession | null {
  const token = tokenStorage.getToken();
  const user  = tokenStorage.getUser<AuthUser>();
  const role  = tokenStorage.getRole() as UserRole | null;
  if (token && user && role) return { token, user, role };
  return null;
}

const userKey = (s: AuthSession | null) =>
  s ? s.user.id ?? s.user._id ?? s.user.email : null;

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSessionState] = useState<AuthSession | null>(
    loadInitialSession
  );
  // Mirrors `session` so the stable callbacks below can compare users.
  const sessionRef = useRef(session);

  const setSession = useCallback((s: AuthSession) => {
    // A different user (or a fresh login) must not see the previous user's
    // cached queries. Profile updates for the same user keep the cache.
    const nextOwner = userKey(s);
    if (userKey(sessionRef.current) !== nextOwner) queryClient.clear();
    // A different person logging in on this device must not inherit the
    // previous user's active trip or confirmations.
    const prevOwner = readOwner();
    if (prevOwner && prevOwner !== nextOwner) clearUserClientState();
    writeOwner(nextOwner);
    tokenStorage.setSession(s.token, s.user, s.role);
    // Re-link this device's push subscription to whoever just signed in
    setTimeout(() => void syncPushSubscription(), 0);
    sessionRef.current = s;
    setSessionState(s);
  }, [queryClient]);

  const clearSession = useCallback(() => {
    // Stop this device getting the signed-out user's notifications
    void disablePush(tokenStorage.getToken());
    tokenStorage.clear();
    queryClient.clear();
    clearUserClientState();
    sessionRef.current = null;
    setSessionState(null);
  }, [queryClient]);

  // The axios 401 handler clears the token outside React; mirror it here.
  // Unlike an explicit logout, keep per-user state (e.g. an active trip) so the
  // same user can log back in and resume or end it. setSession clears it if a
  // different user logs in instead.
  const expireSession = useCallback(() => {
    tokenStorage.clear();
    queryClient.clear();
    disconnectSocket();
    sessionRef.current = null;
    setSessionState(null);
  }, [queryClient]);
  useEffect(() => onSessionExpired(expireSession), [expireSession]);

  const value = useMemo(
    () => ({ session, isAuthenticated: session !== null, setSession, clearSession }),
    [session, setSession, clearSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
