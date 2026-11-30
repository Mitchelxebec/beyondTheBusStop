import { api } from "../lib/axios";

export interface TrustedContact {
  name: string;
  email: string;
}

/** GET /users/me/trusted-contacts */
export async function getTrustedContacts(): Promise<TrustedContact[]> {
  const { data } = await api.get<{ contacts: TrustedContact[] }>("/users/me/trusted-contacts");
  return data.contacts ?? [];
}

/** PUT /users/me/trusted-contacts (replaces the list, max 3) */
export async function setTrustedContacts(contacts: TrustedContact[]): Promise<TrustedContact[]> {
  const { data } = await api.put<{ contacts: TrustedContact[] }>("/users/me/trusted-contacts", { contacts });
  return data.contacts ?? [];
}

/** POST /trips/:tripId/notify: emails the trip to the saved trusted contacts */
export async function notifyTripContacts(tripId: string): Promise<{ message: string; notified: string[] }> {
  const { data } = await api.post(`/trips/${encodeURIComponent(tripId)}/notify`, {});
  return data;
}
