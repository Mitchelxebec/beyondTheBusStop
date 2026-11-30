import { Navigate, useSearchParams } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../contexts/AuthContext";
import { safeReturnPath } from "../lib/safeRedirect";
import { homePathFor } from "../lib/authRole";

interface GuestRouteProps {
  children: ReactNode;
}

/**
 * Blocks authenticated users from seeing auth pages (login, register, etc.).
 * If already logged in, redirect to a safe `?return=` path when present
 * (so a fresh login lands on the deep link it was sent from), otherwise to
 * the correct home for their role.
 *
 * Note: useLogin also navigates on success. Router navigations run in a
 * transition, so this guard can render first — it must agree with useLogin
 * on the destination or it would override the return path.
 */
const GuestRoute = ({ children }: GuestRouteProps) => {
  const { isAuthenticated, session } = useAuth();
  const [searchParams] = useSearchParams();

  if (isAuthenticated) {
    const to =
      safeReturnPath(searchParams.get("return")) ??
      homePathFor(session?.role === "business" ? "business" : "commuter");
    return <Navigate to={to} replace />;
  }

  return <>{children}</>;
};

export default GuestRoute;
