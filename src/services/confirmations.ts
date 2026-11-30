import { api } from "../lib/axios";
import type {
  GetRouteConfirmationsResponse,
  CreateConfirmationPayload,
  CreateConfirmationResponse,
  UpdateConfirmationPayload,
  UpdateConfirmationResponse,
  DeleteConfirmationResponse,
} from "../types/confirmations";

/** GET /api/confirmations/routes/:routeId — public */
export async function getRouteConfirmations(
  routeId: string
): Promise<GetRouteConfirmationsResponse> {
  const { data } = await api.get<GetRouteConfirmationsResponse>(
    `/confirmations/routes/${encodeURIComponent(routeId)}`
  );
  return data;
}

/** POST /api/confirmations/:routeId — requires Bearer token (any logged-in user) */
export async function createConfirmation(
  routeId: string,
  payload: CreateConfirmationPayload
): Promise<CreateConfirmationResponse> {
  const { data } = await api.post<CreateConfirmationResponse>(
    `/confirmations/${encodeURIComponent(routeId)}`,
    {
      ...payload,
      routeId,
    }
  );
  return data;
}

/** PATCH /api/confirmations/:confirmationId — requires Bearer token (owner or admin)
 *  Note: only confirmedFare is saved by the backend; verificationStatus is not updatable here.
 */
export async function updateConfirmation(
  confirmationId: string,
  payload: UpdateConfirmationPayload
): Promise<UpdateConfirmationResponse> {
  const { data } = await api.patch<UpdateConfirmationResponse>(
    `/confirmations/${encodeURIComponent(confirmationId)}`,
    payload
  );
  return data;
}

/** DELETE /api/confirmations/:confirmationId — requires Bearer token (admin only) */
export async function deleteConfirmation(
  confirmationId: string
): Promise<DeleteConfirmationResponse> {
  const { data } = await api.delete<DeleteConfirmationResponse>(
    `/confirmations/${encodeURIComponent(confirmationId)}`
  );
  return data;
}

// ─── Session Confirmation Storage Helpers ─────────────────────────────────────

export const getSessionConfirmed = (rId?: string): boolean => {
  if (!rId) return false;
  try {
    const raw = sessionStorage.getItem("btbs_confirmed_routes");
    if (!raw) return false;
    const list: string[] = JSON.parse(raw);
    return Array.isArray(list) && list.includes(rId);
  } catch {
    return false;
  }
};

export const recordSessionConfirmed = (rId?: string): void => {
  if (!rId) return;
  try {
    const raw = sessionStorage.getItem("btbs_confirmed_routes");
    const list: string[] = raw ? JSON.parse(raw) : [];
    if (!list.includes(rId)) {
      list.push(rId);
      sessionStorage.setItem("btbs_confirmed_routes", JSON.stringify(list));
    }
  } catch {
    // Ignore storage errors
  }
};
