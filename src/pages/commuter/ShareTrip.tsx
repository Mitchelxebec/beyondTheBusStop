import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../contexts/AuthContext";
import {
  BottomNavBar,
  DEFAULT_NAV_ITEMS,
  PrimaryButton,
  SecondaryButton,
  SectionLabel,
  Toast,
  ConfirmRouteModal,
} from "../../components";
import { useCreateTrip, useStartTrip, useEndTrip, useTrip } from "../../hooks/useTrips";
import { useToast } from "../../hooks/useToast";
import {
  shareTrip,
  endTrip,
  getStoredActiveTrip,
  storeActiveTrip,
  clearStoredActiveTrip,
  type StoredActiveTrip,
} from "../../services/trips";
import {
  getSessionConfirmed,
  recordSessionConfirmed,
} from "../../services/confirmations";
import { getSocket, disconnectSocket } from "../../lib/socket";
import TrustedContactsShare from "../../components/TrustedContactsShare";
import type { Trip } from "../../types/trips";

// ─── Icons ─────────────────────────────────────────────────────────────────────

const BackIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);

const ProfileIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);

const ClockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </svg>
);

const FareIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="6" width="20" height="12" rx="2" />
    <circle cx="12" cy="12" r="2" />
  </svg>
);

const ShieldIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">
    <path d="M12 2L4 6v6c0 5.25 3.5 10.15 8 11 4.5-.85 8-5.75 8-11V6l-8-4z" />
  </svg>
);

const WhatsAppIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const CopyIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
  </svg>
);

const CheckCircleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10A58A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const StopIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="2" />
  </svg>
);

const ShareIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
  </svg>
);

// ─── Step definitions ──────────────────────────────────────────────────────────

type Step = "prepare" | "resume" | "sharing" | "done";

// ─── Page ──────────────────────────────────────────────────────────────────────

/** Extracts the first number from strings like "₦200 – ₦500" or "₦1,200". */
function parseFirstFare(fare?: string): number | undefined {
  if (typeof fare !== "string") return undefined;
  const match = fare.replace(/,/g, "").match(/\d+(?:\.\d+)?/);
  if (!match) return undefined;
  const value = Number(match[0]);
  return Number.isFinite(value) && value > 0 ? value : undefined;
}

type GeoStatus = "idle" | "waiting" | "active" | "error";

function describeGeoError(err: GeolocationPositionError): string {
  switch (err.code) {
    case err.PERMISSION_DENIED:
      return "Location permission was denied. Allow location access for this site so your contacts can follow your trip.";
    case err.POSITION_UNAVAILABLE:
      return "Your location is currently unavailable. Check that GPS/location services are turned on.";
    case err.TIMEOUT:
      return "Still waiting for a GPS fix. Move somewhere with a clearer view of the sky.";
    default:
      return "Could not read your location.";
  }
}

const ShareTrip = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { session } = useAuth();

  // Previously started trip in this browser session (survives refresh)
  // Kept in state (not just read at mount) so it always matches what's persisted.
  const [storedTrip, setStoredTrip] = useState(() => getStoredActiveTrip());

  // Route data passed via location.state from RouteDetails
  const stateRoute = location.state as {
    origin?: string;
    destination?: string;
    fare?: string;
    routeId?: string;
  } | null;


  const [now] = useState(() =>
    new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
  );

  // ── State ──────────────────────────────────────────────────────────────────
  const [step, setStep]           = useState<Step>(storedTrip ? "resume" : "prepare");

  // While a restored trip is shown, display its details; otherwise the route passed in
  const restored = step !== "prepare" && storedTrip ? storedTrip : null;
  const origin      = restored?.origin      ?? stateRoute?.origin      ?? "–";
  const destination = restored?.destination ?? stateRoute?.destination ?? "–";
  const fare        = restored?.fare        ?? stateRoute?.fare        ?? "–";
  const routeId     = restored?.routeId     ?? stateRoute?.routeId;
  const [activeTrip, setActiveTrip] = useState<Trip | null>(() =>
    storedTrip
      ? ({
          ...(storedTrip.trip ?? {}),
          _id: storedTrip.tripId,
          shareToken: storedTrip.shareToken,
          routeId: storedTrip.routeId ?? storedTrip.trip?.routeId ?? "",
          status: "active",
        } as Trip)
      : null
  );
  const [sharePayload, setSharePayload] = useState<{
    shareToken: string;
    shareUrl: string;
    whatsappMessage: string;
  } | null>(() =>
    storedTrip
      ? {
          shareToken: storedTrip.shareToken,
          shareUrl: storedTrip.shareUrl,
          whatsappMessage: storedTrip.whatsappMessage,
        }
      : null
  );
  const [copied, setCopied]       = useState(false);
  const { toastMessage: toastMsg, showToast } = useToast(3500);
  const [endConfirm, setEndConfirm] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const startingRef = useRef(false);
  const endingRef = useRef(false);

  // ── Geolocation state ──────────────────────────────────────────────────────
  const geoSupported = typeof navigator !== "undefined" && "geolocation" in navigator;
  const [geoStatus, setGeoStatus] = useState<GeoStatus>("idle");
  const [geoError, setGeoError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const stopWatch = () => {
    if (watchIdRef.current !== null && geoSupported) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    watchIdRef.current = null;
  };

  // Verify a resumed trip is still active on the server
  const { data: resumedTripData } = useTrip(step === "resume" ? storedTrip?.tripId : undefined);
  const resumedTripEnded =
    step === "resume" &&
    Boolean(resumedTripData) &&
    resumedTripData?.status !== "active" &&
    resumedTripData?.status !== "planned";

  // ── Route Confirmation State ────────────────────────────────────────────────
  const effectiveRouteId = activeTrip?.routeId || routeId;
  const effectiveOrigin = activeTrip?.origin?.name || origin;
  const effectiveDest = activeTrip?.destination?.name || destination;
  const calculatedFare =
    activeTrip && (activeTrip.fareLow || activeTrip.fareHigh)
      ? Math.round(((activeTrip.fareLow || 0) + (activeTrip.fareHigh || 0)) / 2)
      : parseFirstFare(fare);

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [confirmedRouteId, setConfirmedRouteId] = useState<string | null>(null);
  const isSessionConfirmed =
    Boolean(effectiveRouteId) &&
    (confirmedRouteId === effectiveRouteId || getSessionConfirmed(effectiveRouteId));

  // ── Mutations ──────────────────────────────────────────────────────────────
  const createTripMutation = useCreateTrip();
  const startTripMutation  = useStartTrip();
  const endTripMutation    = useEndTrip();

  // ── Derived ───────────────────────────────────────────────────────────────
  const isBusy =
    isStarting ||
    createTripMutation.isPending ||
    startTripMutation.isPending ||
    endTripMutation.isPending;

  // Disconnect the sender socket when leaving the page
  useEffect(() => () => disconnectSocket(), []);

  // ─── Step 1 → 2: Create trip + start it + fetch share payload (one guarded flow)
  const handleStartSharing = async () => {
    if (startingRef.current || isBusy) return;
    if (!routeId) {
      showToast("No route selected. Go back and pick a route.");
      return;
    }

    startingRef.current = true;
    setIsStarting(true);
    let createdTripId: string | null = null;

    try {
      // 1. Create the trip record
      const createRes = await createTripMutation.mutateAsync(routeId);
      const trip = createRes.trip;
      createdTripId = trip._id;

      // 2. Immediately start the trip so live tracking is enabled
      await startTripMutation.mutateAsync(trip._id);

      // 3. Fetch share payload (token + WhatsApp message + URL)
      const shareRes = await shareTrip(trip._id);

      const shareToken = shareRes.share.shareToken;
      // Construct guaranteed valid URL from window.location.origin
      const validShareUrl = `${window.location.origin}/trip/${encodeURIComponent(shareToken)}`;
      // The app appends its own tracking link, so drop the server's link line
      const cleanWhatsappMessage = (shareRes.share.whatsappMessage || "")
        .replace(/undefined\/trip\/\w+/g, validShareUrl)
        .split("\n")
        .filter((line) => !line.startsWith("Follow my trip live:"))
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

      const nextTrip: Trip = { ...trip, status: "active", shareToken };
      const entry: StoredActiveTrip = {
        tripId: trip._id,
        shareToken,
        routeId: trip.routeId || routeId,
        shareUrl: validShareUrl,
        whatsappMessage: cleanWhatsappMessage,
        origin,
        destination,
        fare,
        trip: nextTrip,
      };
      storeActiveTrip(entry);
      setStoredTrip(entry);
      setActiveTrip(nextTrip);
      setSharePayload({
        shareToken,
        shareUrl: validShareUrl,
        whatsappMessage: cleanWhatsappMessage,
      });
      setGeoStatus("waiting");
      setGeoError(null);
      setStep("sharing");
    } catch (err: unknown) {
      // Clean up an orphaned trip if creation succeeded but start/share failed
      if (createdTripId) {
        try {
          await endTrip(createdTripId);
        } catch (cleanupErr) {
          console.warn("[ShareTrip] Failed to clean up orphaned trip:", cleanupErr);
        }
      }
      const msg = err instanceof Error ? err.message : "Something went wrong.";
      showToast(msg);
    } finally {
      startingRef.current = false;
      setIsStarting(false);
    }
  };

  // ─── Resume a trip restored from sessionStorage ────────────────────────────
  const handleResume = () => {
    setGeoStatus("waiting");
    setGeoError(null);
    setStep("sharing");
  };

  const handleDiscardStoredTrip = () => {
    clearStoredActiveTrip();
    setStoredTrip(null);
    setActiveTrip(null);
    setSharePayload(null);
    setStep("prepare");
  };

  // ─── Live Location Broadcasting via Socket.IO ──────────────────────────────
  useEffect(() => {
    if (step !== "sharing" || !activeTrip?.shareToken || activeTrip.status !== "active") {
      return;
    }
    if (!geoSupported) return;

    const socket = getSocket();
    if (!socket.connected) {
      socket.connect();
    }

    const shareToken = activeTrip.shareToken;
    let lastLat: number | null = null;
    let lastLng: number | null = null;

    const sendLocation = (pos: GeolocationPosition) => {
      const { latitude, longitude } = pos.coords;
      setGeoStatus("active");
      setGeoError(null);
      // Broadcast if coordinates moved by ~10m or on first position
      if (
        lastLat === null ||
        Math.abs(latitude - lastLat) > 0.0001 ||
        Math.abs(longitude - (lastLng ?? 0)) > 0.0001
      ) {
        lastLat = latitude;
        lastLng = longitude;
        socket.emit("locationUpdate", {
          shareToken,
          latitude,
          longitude,
        });
      }
    };

    const handleGeoError = (err: GeolocationPositionError) => {
      console.warn("Geolocation error:", err);
      setGeoError(describeGeoError(err));
      setGeoStatus(err.code === err.TIMEOUT ? "waiting" : "error");
    };

    // Send immediate initial position
    navigator.geolocation.getCurrentPosition(sendLocation, handleGeoError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 5000,
    });

    // Continuously watch moving position
    const watchId = navigator.geolocation.watchPosition(sendLocation, handleGeoError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 5000,
    });
    watchIdRef.current = watchId;

    return () => {
      navigator.geolocation.clearWatch(watchId);
      if (watchIdRef.current === watchId) watchIdRef.current = null;
    };
  }, [step, activeTrip?.shareToken, activeTrip?.status, geoSupported]);

  // ─── Open WhatsApp with pre-filled message ────────────────────────────────
  const handleWhatsApp = () => {
    if (!sharePayload) return;
    const text = encodeURIComponent(
      `${sharePayload.whatsappMessage}\n\n🔗 Track live: ${sharePayload.shareUrl}`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  // ─── Copy share link to clipboard ────────────────────────────────────────
  const handleCopyLink = async () => {
    if (!sharePayload?.shareUrl) return;
    try {
      await navigator.clipboard.writeText(sharePayload.shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast("Could not copy link. Please copy it manually.");
    }
  };

  // ─── End trip ─────────────────────────────────────────────────────────────
  const handleEndTrip = async () => {
    if (!activeTrip || endingRef.current) return;
    endingRef.current = true;
    setEndConfirm(false);
    try {
      // 1. End on the server first so the trip status is authoritative
      await endTripMutation.mutateAsync(activeTrip._id);

      // 2. Then tell viewers sharing has stopped
      const socket = getSocket();
      if (socket.connected && activeTrip.shareToken) {
        socket.emit("stopLocationSharing", activeTrip.shareToken);
      }

      clearStoredActiveTrip();
      setStoredTrip(null);
      setGeoStatus("idle");
      setStep("done");
      const targetRouteId = activeTrip.routeId || routeId;
      if (targetRouteId && !getSessionConfirmed(targetRouteId)) {
        setIsConfirmModalOpen(true);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not end trip.";
      showToast(msg);
      // Tracking is paused; let the user retry ending or resume sharing
      setGeoStatus("idle");
      setStep("resume");
    } finally {
      // Always stop the GPS watch, whether or not ending succeeded
      stopWatch();
      endingRef.current = false;
    }
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col min-h-dvh bg-surface">
      <BottomNavBar items={DEFAULT_NAV_ITEMS} />

      {/* ── Sub-header ──────────────────────────────────────────────────────── */}
      <div className="w-full pt-16">
        <div
          className="px-4 sm:px-6 py-4 w-full mx-auto flex items-center justify-between"
          style={{ maxWidth: "min(100%, 72rem)" }}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-1.5 -ml-1.5 rounded-lg text-ink hover:bg-black/5 active:scale-95 transition-all cursor-pointer"
              aria-label="Go back"
            >
              <BackIcon />
            </button>
            <div>
              <h1 className="text-base font-semibold text-ink m-0">Share Trip</h1>
              <p className="text-xs text-ink-muted m-0">
                {step === "prepare" && "Start your trip and get a live tracking link."}
                {step === "resume"  && "You have a trip in progress. Resume sharing or end it."}
                {step === "sharing" && "Your trip is live — share the link with your contacts."}
                {step === "done"    && "Trip completed. Stay safe!"}
              </p>
            </div>
          </div>

          {session?.user && (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-black/5 text-xs text-ink-soft shadow-2xs">
              <ProfileIcon />
              <span className="font-medium truncate max-w-35">
                {session.user.fullName || "Commuter"}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ── Main ──────────────────────────────────────────────────────────────── */}
      <main
        className="flex-1 w-full mx-auto px-4 sm:px-6 pb-12 flex flex-col gap-6"
        style={{ maxWidth: "min(100%, 72rem)" }}
        aria-label="Share trip content"
      >
        <div className="flex flex-col lg:flex-row gap-6 items-start">

          {/* ── Route card ──────────────────────────────────────────────────── */}
          <div className="w-full lg:w-80 shrink-0 flex flex-col gap-4">
            <div className="bg-brand-500 rounded-2xl p-5 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-bold text-brand-700">
                    {step === "sharing" || step === "resume" ? "Active Trip" : step === "done" ? "Completed Trip" : "Selected Route"}
                  </span>
                  <div className="flex items-center gap-2 text-white font-bold text-lg flex-wrap">
                    <span>{origin}</span>
                    <span className="text-white/60">→</span>
                    <span>{destination}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 bg-ink text-white text-xs font-semibold px-3 py-1.5 rounded-full shrink-0">
                  <ClockIcon />
                  <span>{now}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-white/90 text-sm font-medium">
                <FareIcon />
                <span>Est. Fare: <span className="font-bold">{fare}</span></span>
              </div>

              {/* Status badge */}
              {step !== "prepare" && (
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold w-fit ${
                  step === "sharing" && geoStatus === "active" ? "bg-white/20 text-white" : "bg-white/10 text-white/80"
                }`}>
                  <span className={`w-2 h-2 rounded-full ${step === "sharing" && geoStatus === "active" ? "bg-white animate-pulse" : "bg-white/50"}`} />
                  {step === "done"
                    ? "Trip Ended"
                    : step === "resume"
                    ? "Tracking Paused"
                    : geoStatus === "active"
                    ? "Live — Tracking Active"
                    : geoStatus === "error" || !geoSupported
                    ? "Location Unavailable"
                    : "Waiting for GPS…"}
                </div>
              )}
            </div>

            {/* Safety notice */}
            <div className="flex items-start gap-3 bg-brand-700 text-white rounded-xl p-4">
              <span className="shrink-0 mt-0.5 text-brand-100">
                <ShieldIcon />
              </span>
              <p className="text-xs leading-relaxed text-white/90">
                {step === "prepare"
                  ? "Starting a trip generates a live tracking link. Anyone with the link can follow your journey until you end it."
                  : step === "resume"
                  ? "Your trip is still active but your location is not being shared. Resume sharing or end the trip."
                  : step === "sharing"
                  ? "Your trip is live. Share the link via WhatsApp or copy it to send through any channel."
                  : "Your trip has ended. The tracking link is no longer active."}
              </p>
            </div>
          </div>

          {/* ── Right panel ─────────────────────────────────────────────────── */}
          <div className="flex-1 flex flex-col gap-5 w-full">

            {/* ── STEP: prepare ─────────────────────────────────────────────── */}
            {step === "prepare" && (
              <div className="flex flex-col gap-5">
                <section className="bg-white rounded-2xl p-5 border border-black/5 flex flex-col gap-3">
                  <SectionLabel>How it works</SectionLabel>
                  <ol className="flex flex-col gap-3 list-none m-0 p-0">
                    {[
                      { n: "1", text: "Tap \"Start Trip & Get Link\" below." },
                      { n: "2", text: "Your trip goes live and a unique tracking link is generated." },
                      { n: "3", text: "Share the link via WhatsApp or copy it to any chat app." },
                      { n: "4", text: "When you arrive, tap \"End Trip\" to stop sharing." },
                    ].map(({ n, text }) => (
                      <li key={n} className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-brand-500/15 text-brand-700 text-xs font-bold flex items-center justify-center shrink-0">
                          {n}
                        </span>
                        <span className="text-sm text-ink-soft">{text}</span>
                      </li>
                    ))}
                  </ol>
                </section>

                {!routeId && (
                  <div className="bg-brand-50 border border-brand-600/40 rounded-xl p-4 text-xs text-brand-700 font-medium">
                    No route selected. Please go back and open a route first, then tap "Share Trip".
                  </div>
                )}

                <PrimaryButton
                  width="full"
                  onClick={handleStartSharing}
                  disabled={isBusy || !routeId}
                >
                  <ShareIcon />
                  {isBusy ? "Starting trip…" : "Start Trip & Get Link"}
                </PrimaryButton>

                <SecondaryButton width="full" onClick={() => navigate(-1)}>
                  Cancel
                </SecondaryButton>
              </div>
            )}

            {/* ── STEP: resume (restored from this browser session) ───────────── */}
            {step === "resume" && (
              <div className="flex flex-col gap-5">
                {resumedTripEnded ? (
                  <section className="bg-white rounded-2xl p-5 border border-black/5 flex flex-col gap-3">
                    <SectionLabel>Trip already ended</SectionLabel>
                    <p className="text-sm text-ink-soft m-0">
                      Your previous trip is no longer active. You can start a new trip.
                    </p>
                    <PrimaryButton width="full" onClick={handleDiscardStoredTrip}>
                      Start a New Trip
                    </PrimaryButton>
                  </section>
                ) : (
                  <>
                    <section className="bg-white rounded-2xl p-5 border border-black/5 flex flex-col gap-3">
                      <SectionLabel>Trip in progress</SectionLabel>
                      <p className="text-sm text-ink-soft m-0">
                        Your trip is still active. Resume sharing your live location, or end the trip if you have arrived.
                      </p>
                      {sharePayload?.shareUrl && (
                        <span className="text-xs text-ink-soft break-all font-mono bg-surface rounded-xl px-4 py-3 border border-black/5">
                          {sharePayload.shareUrl}
                        </span>
                      )}
                    </section>
                    <PrimaryButton width="full" onClick={handleResume} disabled={isBusy}>
                      <ShareIcon />
                      Resume Sharing
                    </PrimaryButton>
                    <button
                      type="button"
                      onClick={handleEndTrip}
                      disabled={isBusy}
                      className="w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border-2 border-danger/40 bg-danger-50 text-danger text-sm font-bold hover:bg-danger/10 active:scale-[0.98] transition-all disabled:opacity-60"
                    >
                      <StopIcon />
                      {isBusy ? "Ending trip…" : "End Trip"}
                    </button>
                  </>
                )}
              </div>
            )}

            {/* ── STEP: sharing ─────────────────────────────────────────────── */}
            {step === "sharing" && sharePayload && (
              <div className="flex flex-col gap-5">

                {/* Location status */}
                {(!geoSupported || geoError) && (
                  <div
                    role="alert"
                    className={`rounded-xl p-4 text-xs font-medium border ${
                      !geoSupported || geoStatus === "error"
                        ? "bg-danger-50 border-danger/20 text-danger"
                        : "bg-brand-50 border-brand-600/40 text-brand-700"
                    }`}
                  >
                    {!geoSupported
                      ? "This browser does not support location sharing, so your contacts will not see your live position."
                      : geoError}
                  </div>
                )}
                {geoSupported && geoStatus === "waiting" && !geoError && (
                  <div role="status" className="rounded-xl p-4 text-xs font-medium bg-brand-50 border border-brand-600/40 text-brand-700">
                    Waiting for your first GPS position…
                  </div>
                )}
                <p className="text-xs text-ink-muted m-0">
                  Keep this page open with your screen on — live tracking pauses if your phone locks or you switch apps.
                </p>

                {/* Share link card */}
                <section className="bg-white rounded-2xl p-5 border border-black/5 flex flex-col gap-4">
                  <SectionLabel>Your Live Tracking Link</SectionLabel>

                  {/* URL display */}
                  <div className="flex items-center gap-2 bg-surface rounded-xl px-4 py-3 border border-black/5">
                    <span className="text-xs text-ink-soft flex-1 break-all font-mono leading-relaxed">
                      {sharePayload.shareUrl}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="shrink-0 p-2 rounded-lg bg-white border border-black/10 text-ink hover:bg-brand-500/10 hover:border-brand-500/40 transition-all active:scale-95"
                      aria-label="Copy link"
                    >
                      {copied ? <CheckCircleIcon /> : <CopyIcon />}
                    </button>
                  </div>

                  {copied && (
                    <p className="text-xs text-brand-700 font-semibold -mt-2">
                      ✓ Link copied to clipboard
                    </p>
                  )}

                  {/* WhatsApp CTA */}
                  <button
                    type="button"
                    onClick={handleWhatsApp}
                    className="w-full flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl bg-[#25D366] text-white text-sm font-bold hover:bg-[#1EBE5D] active:scale-[0.98] transition-all shadow-sm"
                  >
                    <WhatsAppIcon />
                    Share on WhatsApp
                  </button>

                  <SecondaryButton
                    width="full"
                    onClick={handleCopyLink}
                  >
                    <CopyIcon />
                    {copied ? "Copied!" : "Copy Link"}
                  </SecondaryButton>
                </section>

                {activeTrip?._id && <TrustedContactsShare tripId={activeTrip._id} />}

                {/* Trip info summary */}
                <section className="bg-white rounded-2xl p-5 border border-black/5 flex flex-col gap-2">
                  <SectionLabel>Trip Summary</SectionLabel>
                  {activeTrip && (
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      <dt className="text-ink-muted text-xs">Vehicle</dt>
                      <dd className="font-semibold text-ink capitalize m-0">{activeTrip.vehicleType || "—"}</dd>
                      <dt className="text-ink-muted text-xs">Boarding</dt>
                      <dd className="font-semibold text-ink m-0">{activeTrip.boardingPoint?.name || activeTrip.origin?.name || "—"}</dd>
                      <dt className="text-ink-muted text-xs">Drop-off</dt>
                      <dd className="font-semibold text-ink m-0">{activeTrip.dropOffPoint?.name || activeTrip.destination?.name || "—"}</dd>
                      <dt className="text-ink-muted text-xs">Fare range</dt>
                      <dd className="font-semibold text-ink m-0">
                        {activeTrip.fareLow != null && activeTrip.fareHigh != null
                          ? `₦${activeTrip.fareLow} – ₦${activeTrip.fareHigh}`
                          : fare}
                      </dd>
                    </dl>
                  )}
                </section>

                {/* End trip */}
                {!endConfirm ? (
                  <button
                    type="button"
                    onClick={() => setEndConfirm(true)}
                    className="w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border-2 border-danger/40 bg-danger-50 text-danger text-sm font-bold hover:bg-danger/10 active:scale-[0.98] transition-all"
                    disabled={isBusy}
                  >
                    <StopIcon />
                    {isBusy ? "Ending trip…" : "End Trip"}
                  </button>
                ) : (
                  <div className="flex flex-col gap-3 bg-danger-50 rounded-2xl p-4 border border-danger/20">
                    <p className="text-sm font-semibold text-danger m-0">
                      Are you sure you want to end this trip? The tracking link will stop working.
                    </p>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={handleEndTrip}
                        disabled={isBusy}
                        className="flex-1 py-2.5 rounded-xl bg-danger text-white text-sm font-bold hover:bg-danger transition-colors disabled:opacity-60"
                      >
                        {isBusy ? "Ending…" : "Yes, End Trip"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEndConfirm(false)}
                        className="flex-1 py-2.5 rounded-xl bg-white border border-black/10 text-ink text-sm font-semibold hover:bg-neutral-50 transition-colors"
                      >
                        Keep Sharing
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── STEP: done ────────────────────────────────────────────────── */}
            {step === "done" && (
              <div className="flex flex-col gap-5">
                <section className="bg-white rounded-2xl p-6 border border-black/5 flex flex-col items-center gap-4 text-center">
                  <div className="w-14 h-14 rounded-full bg-brand-500/15 flex items-center justify-center">
                    <CheckCircleIcon />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-ink m-0">Trip Completed</h2>
                    <p className="text-xs text-ink-muted mt-1">
                      Your tracking link has been deactivated. You arrived safely!
                    </p>
                  </div>
                </section>

                {/* ── Route Confirmation Feedback Section ── */}
                {Boolean(effectiveRouteId) && (
                  <section
                    aria-labelledby="confirm-route-section-heading"
                    className="bg-white rounded-2xl p-5 border border-black/5 flex flex-col gap-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-bold text-brand-700">
                          Community Reliability
                        </span>
                        <h3 id="confirm-route-section-heading" className="text-sm font-bold text-ink m-0">
                          Help other commuters
                        </h3>
                        <p className="text-xs text-ink-muted m-0 leading-relaxed">
                          Did you just use this route? Confirm the fare and your ride experience to keep corridor information accurate for everyone.
                        </p>
                      </div>
                      <div className="w-9 h-9 rounded-xl bg-brand-700/10 flex items-center justify-center text-brand-700 shrink-0">
                        <CheckCircleIcon />
                      </div>
                    </div>

                    <div className="pt-1">
                      {isSessionConfirmed ? (
                        <div className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-brand-50 border border-brand-500/30 text-brand-600 text-xs font-bold w-full select-none">
                          <CheckCircleIcon />
                          <span>Route Confirmed ✓</span>
                        </div>
                      ) : (
                        <PrimaryButton
                          id="open-confirm-route-modal-share-btn"
                          onClick={() => setIsConfirmModalOpen(true)}
                          width="full"
                        >
                          <CheckCircleIcon />
                          <span>Yes, confirm this route</span>
                        </PrimaryButton>
                      )}
                    </div>
                  </section>
                )}

                <PrimaryButton width="full" onClick={() => navigate("/home")}>
                  Back to Home
                </PrimaryButton>

                <SecondaryButton width="full" onClick={() => navigate("/routes")}>
                  Browse Routes
                </SecondaryButton>
              </div>
            )}

          </div>
        </div>
      </main>

      {/* Confirm Route Experience Modal */}
      {Boolean(effectiveRouteId) && (
        <ConfirmRouteModal
          isOpen={isConfirmModalOpen && Boolean(effectiveRouteId)}
          onClose={() => setIsConfirmModalOpen(false)}
          routeId={effectiveRouteId || ""}
          originName={effectiveOrigin}
          destName={effectiveDest}
          initialFare={calculatedFare}
          onSuccess={(response) => {
            if (effectiveRouteId && response?.route) {
              // Invalidate every route query (all, search, detail)
              queryClient.invalidateQueries({ queryKey: ["routes"] });
              recordSessionConfirmed(effectiveRouteId);
              setConfirmedRouteId(effectiveRouteId);
            }
            showToast("Thank you! Your confirmation helps improve this route's reliability.");
          }}
        />
      )}

      <Toast message={toastMsg} />
    </div>
  );
};

export default ShareTrip;
