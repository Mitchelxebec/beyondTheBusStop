import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";
import { isIOS, isStandalone } from "../lib/push";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "btbs_install_dismissed_at";
const SNOOZE_DAYS = 14;

const recentlyDismissed = () => {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY));
    return at > 0 && Date.now() - at < SNOOZE_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
};

/**
 * "Add BTBS to your home screen" banner.
 * Android/desktop: uses the browser's install prompt.
 * iPhone: shows the Share → Add to Home Screen steps (Safari has no prompt API).
 */
const InstallPrompt = () => {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIOS, setShowIOS] = useState(false);
  const [hidden, setHidden] = useState(() => isStandalone() || recentlyDismissed());

  useEffect(() => {
    if (hidden) return;

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setHidden(true);

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    // Safari on iPhone never fires beforeinstallprompt
    const timer = isIOS() ? window.setTimeout(() => setShowIOS(true), 4000) : undefined;

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      if (timer) window.clearTimeout(timer);
    };
  }, [hidden]);

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* storage unavailable */
    }
    setHidden(true);
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    if (outcome === "accepted") setHidden(true);
    setDeferred(null);
  };

  if (hidden || (!deferred && !showIOS)) return null;

  return (
    <div className="install-prompt fixed inset-x-0 bottom-0 z-60 px-3 safe-bottom" role="dialog" aria-label="Install the app">
      <div className="mx-auto flex max-w-md items-start gap-3 rounded-2xl border border-line bg-white p-4 shadow-lg">
        <img src="/icons/icon-192.png" alt="" className="h-11 w-11 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-ink">Add BTBS to your home screen</p>
          {deferred ? (
            <p className="mt-0.5 text-sm text-ink-muted">Opens like an app, works on weak signal, and can send fare reminders.</p>
          ) : (
            <p className="mt-0.5 text-sm text-ink-muted">
              Tap <Share className="inline h-4 w-4 -translate-y-px text-ink" /> Share, then <b className="font-semibold text-ink">Add to Home Screen</b>.
            </p>
          )}
          {deferred && (
            <button
              type="button"
              onClick={install}
              className="mt-3 inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-black"
            >
              <Download className="h-4 w-4" /> Install app
            </button>
          )}
        </div>
        <button type="button" onClick={dismiss} aria-label="Not now" className="-m-1 rounded-lg p-1 text-ink-faint hover:text-ink">
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

export default InstallPrompt;
