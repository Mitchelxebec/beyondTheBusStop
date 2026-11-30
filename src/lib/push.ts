import { api } from "./axios";

/**
 * Web push helpers.
 *
 * Platform rules worth knowing:
 *  - Android / desktop Chrome, Edge, Firefox: works in the browser and when installed.
 *  - iPhone / iPad: works ONLY after "Add to Home Screen" (iOS 16.4+), and the
 *    permission prompt must come from a tap. In Safari tabs, PushManager is missing.
 */

export const isIOS = (): boolean => {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return false;
  // iPadOS reports itself as a Mac with touch
  return /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
};

export const isStandalone = (): boolean =>
  window.matchMedia?.("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

export const isPushSupported = (): boolean =>
  "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

export type PushStatus =
  | "unsupported" // browser can't do push at all
  | "needs-install" // iPhone in Safari: add to home screen first
  | "denied" // user blocked notifications in settings
  | "default" // not asked yet
  | "granted"; // allowed

export const getPushStatus = (): PushStatus => {
  if (!isPushSupported()) return isIOS() && !isStandalone() ? "needs-install" : "unsupported";
  return Notification.permission as PushStatus;
};

const urlBase64ToUint8Array = (base64: string): Uint8Array<ArrayBuffer> => {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  const output = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) output[i] = raw.charCodeAt(i);
  return output;
};

let cachedPublicKey: string | null = null;

const getPublicKey = async (): Promise<string> => {
  if (cachedPublicKey) return cachedPublicKey;
  const { data } = await api.get<{ publicKey: string }>("/notifications/vapid-public-key");
  cachedPublicKey = data.publicKey;
  return data.publicKey;
};

const getRegistration = async (): Promise<ServiceWorkerRegistration> => {
  const existing = await navigator.serviceWorker.getRegistration();
  return existing ?? navigator.serviceWorker.register("/sw.js");
};

/** Creates (or reuses) this device's push subscription and saves it to the account. */
const subscribeDevice = async (): Promise<void> => {
  const registration = await getRegistration();
  await navigator.serviceWorker.ready;

  const applicationServerKey = urlBase64ToUint8Array(await getPublicKey());

  let subscription = await registration.pushManager.getSubscription();

  // A subscription made with an old server key can't receive our pushes
  const currentKey = subscription?.options.applicationServerKey;
  if (subscription && currentKey) {
    const a = new Uint8Array(currentKey);
    const same = a.length === applicationServerKey.length && a.every((v, i) => v === applicationServerKey[i]);
    if (!same) {
      await subscription.unsubscribe();
      subscription = null;
    }
  }

  subscription ??= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });

  await api.post("/notifications/subscriptions", { subscription: subscription.toJSON() });
};

/**
 * Asks for permission (call from a button tap) and registers this device.
 * Returns the resulting status.
 */
export const enablePush = async (): Promise<PushStatus> => {
  const status = getPushStatus();
  if (status === "unsupported" || status === "needs-install" || status === "denied") return status;

  const permission = status === "granted" ? "granted" : await Notification.requestPermission();
  if (permission !== "granted") return permission as PushStatus;

  await subscribeDevice();
  return "granted";
};

/** Silently re-registers on app start / login when permission was already given. */
export const syncPushSubscription = async (): Promise<void> => {
  if (getPushStatus() !== "granted") return;
  try {
    await subscribeDevice();
  } catch (error) {
    console.warn("[push] sync failed", error);
  }
};

/** Turns push off for this device (e.g. on logout so the next user doesn't get alerts). */
export const disablePush = async (token?: string | null): Promise<void> => {
  if (!isPushSupported()) return;
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    const subscription = await registration?.pushManager.getSubscription();
    if (!subscription) return;
    // Token passed explicitly: on logout it is cleared from storage before this resolves
    await api
      .delete("/notifications/subscriptions", {
        data: { endpoint: subscription.endpoint },
        ...(token && { headers: { Authorization: `Bearer ${token}` } }),
      })
      .catch(() => undefined);
    await subscription.unsubscribe();
  } catch (error) {
    console.warn("[push] disable failed", error);
  }
};

export const clearAppBadge = (): void => {
  const nav = navigator as Navigator & { clearAppBadge?: () => Promise<void> };
  nav.clearAppBadge?.().catch(() => undefined);
};
