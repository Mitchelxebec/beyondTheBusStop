import { useState } from "react";
import { BellRing, BellOff, Share, PlusSquare, Check } from "lucide-react";
import { enablePush, getPushStatus, type PushStatus } from "../lib/push";
import { sendTestNotification } from "../services/notifications";

/**
 * Explains and controls push notifications for this device. Handles every
 * platform case, including iPhone (must be added to the home screen first).
 */
const PushSettingsCard = () => {
  const [status, setStatus] = useState<PushStatus>(getPushStatus);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const turnOn = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const next = await enablePush();
      setStatus(next);
      if (next === "granted") setMessage("Notifications are on for this device.");
    } catch {
      setMessage("Couldn't turn on notifications. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const test = async () => {
    setBusy(true);
    try {
      const result = await sendTestNotification();
      setMessage(result.message);
    } catch {
      setMessage("Couldn't send a test notification. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl border border-line bg-white p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          {status === "denied" ? <BellOff className="h-5 w-5" /> : <BellRing className="h-5 w-5" />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-semibold text-ink">Notifications on this device</h2>

          {status === "granted" && (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-brand-700">
              <Check className="h-4 w-4" /> On. We'll remind you to confirm fares and keep you posted.
            </p>
          )}

          {status === "default" && (
            <p className="mt-1 text-sm text-ink-muted">
              Get a nudge to confirm your fare after a trip, plus updates on routes you reported.
            </p>
          )}

          {status === "denied" && (
            <p className="mt-1 text-sm text-ink-muted">
              Notifications are blocked. Allow them for this site in your browser or phone settings, then come back.
            </p>
          )}

          {status === "unsupported" && (
            <p className="mt-1 text-sm text-ink-muted">
              This browser can't show notifications. You'll still find everything in your inbox below.
            </p>
          )}

          {status === "needs-install" && (
            <div className="mt-1 text-sm text-ink-muted">
              <p>On iPhone, notifications work once BTBS is on your home screen:</p>
              <ol className="mt-2 space-y-1.5">
                <li className="flex items-center gap-2">
                  <span className="font-medium text-ink">1.</span> Tap <Share className="inline h-4 w-4 text-ink" /> Share in Safari
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-medium text-ink">2.</span> Choose <PlusSquare className="inline h-4 w-4 text-ink" /> Add to Home Screen
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-medium text-ink">3.</span> Open BTBS from your home screen and turn notifications on
                </li>
              </ol>
            </div>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            {status === "default" && (
              <button
                type="button"
                onClick={turnOn}
                disabled={busy}
                className="rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-black disabled:opacity-60"
              >
                {busy ? "Turning on…" : "Turn on notifications"}
              </button>
            )}
            {status === "granted" && (
              <button
                type="button"
                onClick={test}
                disabled={busy}
                className="rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-surface disabled:opacity-60"
              >
                {busy ? "Sending…" : "Send a test notification"}
              </button>
            )}
          </div>

          {message && <p className="mt-2 text-sm text-ink-soft" role="status">{message}</p>}
        </div>
      </div>
    </section>
  );
};

export default PushSettingsCard;
