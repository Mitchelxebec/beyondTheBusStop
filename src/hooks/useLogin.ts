import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { login } from "../services/auth";
import { useAuth } from "../contexts/AuthContext";
import { safeReturnPath } from "../lib/safeRedirect";
import { homePathFor, toUserRole } from "../lib/authRole";
import type { LoginPayload, UserRole } from "../types/auth";

/**
 * Login mutation — shared by CommmuterLogin and VendorLogin.
 * On success: stores session, then routes to returnPath if provided and safe
 * (used after a session-expiry redirect or a deep link), otherwise routes
 * based on the role the server reports (falling back to the page's role):
 *   - commuter  → /home
 *   - business  → /vendor/home
 */
export function useLogin(role?: UserRole, returnPath?: string | null) {
  const { setSession } = useAuth();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (payload: LoginPayload) =>
      login(role ? { ...payload, expectedRole: role } : payload),
    onSuccess: (data) => {
      const userRole = toUserRole(data.user.role) ?? role ?? "commuter";
      setSession({
        token: data.user.token,
        user: { ...data.user, role: userRole },
        role: userRole,
      });
      navigate(safeReturnPath(returnPath) ?? homePathFor(userRole), { replace: true });
    },
  });
}
