import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Mail, Plus, Send, Trash2, UserRound } from "lucide-react";
import { getTrustedContacts, notifyTripContacts, setTrustedContacts, type TrustedContact } from "../services/trustedContacts";

const MAX_CONTACTS = 3;
const emailOk = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

/**
 * One-tap trip sharing with saved trusted contacts (PRD: "a shared trip notifies
 * the chosen contact with route and approximate timing"). Contacts get an email
 * with the route, fare, estimated arrival and the live tracking link.
 */
const TrustedContactsShare = ({ tripId }: { tripId: string }) => {
  const queryClient = useQueryClient();
  const { data: contacts = [], isLoading } = useQuery({ queryKey: ["trusted-contacts"], queryFn: getTrustedContacts });

  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const save = useMutation({
    mutationFn: (next: TrustedContact[]) => setTrustedContacts(next),
    onSuccess: (saved) => queryClient.setQueryData(["trusted-contacts"], saved),
  });

  const notify = useMutation({
    mutationFn: () => notifyTripContacts(tripId),
    onSuccess: (result) => setSentMessage(result.message),
    onError: () => setSentMessage("Couldn't send right now. Check your connection and try again."),
  });

  const addContact = async () => {
    setError(null);
    if (!name.trim()) return setError("Enter their name");
    if (!emailOk(email)) return setError("Enter a valid email address");
    if (contacts.some((c) => c.email.toLowerCase() === email.trim().toLowerCase())) {
      return setError("That contact is already saved");
    }
    try {
      await save.mutateAsync([...contacts, { name: name.trim(), email: email.trim() }]);
      setName("");
      setEmail("");
      setAdding(false);
    } catch {
      setError("Couldn't save the contact. Try again.");
    }
  };

  const removeContact = (target: string) => save.mutate(contacts.filter((c) => c.email !== target));

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5">
      <div>
        <h2 className="text-[15px] font-semibold text-ink">Send to trusted contacts</h2>
        <p className="mt-0.5 text-sm text-ink-muted">They get your route, fare, arrival time and live link by email.</p>
      </div>

      {isLoading ? (
        <div className="h-12 animate-pulse rounded-xl bg-surface" />
      ) : (
        <ul className="flex flex-col gap-2">
          {contacts.map((c) => (
            <li key={c.email} className="flex items-center gap-3 rounded-xl bg-surface px-3 py-2.5">
              <UserRound className="h-4 w-4 shrink-0 text-ink-muted" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-ink">{c.name}</span>
                <span className="block truncate text-xs text-ink-muted">{c.email}</span>
              </span>
              <button
                type="button"
                onClick={() => removeContact(c.email)}
                aria-label={`Remove ${c.name}`}
                className="rounded-lg p-1.5 text-ink-faint hover:bg-white hover:text-danger"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {adding ? (
        <div className="flex flex-col gap-2 rounded-xl border border-line p-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Their name"
            autoComplete="name"
            className="w-full rounded-lg border border-line bg-white px-3 py-2.5 text-ink outline-none focus:border-brand-500"
          />
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            type="email"
            inputMode="email"
            autoComplete="email"
            className="w-full rounded-lg border border-line bg-white px-3 py-2.5 text-ink outline-none focus:border-brand-500"
          />
          {error && <p className="text-xs font-medium text-danger">{error}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={addContact}
              disabled={save.isPending}
              className="flex-1 rounded-lg bg-ink px-3 py-2.5 text-sm font-semibold text-white hover:bg-black disabled:opacity-60"
            >
              {save.isPending ? "Saving…" : "Save contact"}
            </button>
            <button
              type="button"
              onClick={() => {
                setAdding(false);
                setError(null);
              }}
              className="rounded-lg border border-line px-3 py-2.5 text-sm font-semibold text-ink-soft hover:bg-surface"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        contacts.length < MAX_CONTACTS && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-line px-3 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
          >
            <Plus className="h-4 w-4" /> Add a contact
          </button>
        )
      )}

      {contacts.length > 0 && (
        <button
          type="button"
          onClick={() => notify.mutate()}
          disabled={notify.isPending}
          className="flex items-center justify-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white hover:bg-black disabled:opacity-60"
        >
          {notify.isPending ? <Mail className="h-4 w-4 animate-pulse" /> : <Send className="h-4 w-4" />}
          {notify.isPending ? "Sending…" : `Send trip to ${contacts.length === 1 ? contacts[0].name : `${contacts.length} contacts`}`}
        </button>
      )}

      {sentMessage && (
        <p className="text-sm font-medium text-brand-700" role="status">
          {sentMessage}
        </p>
      )}
    </section>
  );
};

export default TrustedContactsShare;
