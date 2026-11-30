import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PrimaryButton, SecondaryButton, TextInput } from "./";
import { createRoute } from "../services/routes";
import { searchPlaces, getPlaceDetails, resolveCoordinates } from "../services/locations";
import type { VehicleType, CreateRoutePayload, Route, LocationPlace } from "../types/routes";
import { useDialogA11y } from "../hooks/useDialogA11y";

const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M5 5L15 15M5 15L15 5" stroke="#374151" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export interface CreateRouteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (route: Route) => void;
  initialOrigin?: LocationPlace;
  initialDestination?: LocationPlace;
}

/**
 * Shared CreateRouteModal component for both Commuter and Business/Vendor users.
 * Connects directly to POST /api/routes/create via createRoute service.
 * Enforces backend schema: structured origin/destination { placeId, name, lat, lng },
 * boardingPoint, dropOffPoint, and valid vehicle types ('bus' | 'keke' | 'taxi').
 */
const isGenericGpsName = (val?: string | null): boolean => {
  if (!val) return false;
  return val.trim().toLowerCase() === "current location";
};

export const CreateRouteModal = (props: CreateRouteModalProps) =>
  // Mount the form only while open so its state is initialised fresh from the
  // initial props on every open (no prop → state syncing effects needed).
  props.isOpen ? <CreateRouteModalContent {...props} /> : null;

const CreateRouteModalContent = ({
  onClose,
  onSuccess,
  initialOrigin,
  initialDestination,
}: CreateRouteModalProps) => {
  const queryClient = useQueryClient();

  const initialOriginIsGps = isGenericGpsName(initialOrigin?.name);
  const [originName, setOriginName] = useState(initialOriginIsGps ? "" : (initialOrigin?.name ?? ""));
  const [originPlaceId, setOriginPlaceId] = useState(initialOriginIsGps ? "" : (initialOrigin?.placeId ?? ""));
  const [originLat, setOriginLat] = useState<number | undefined>(initialOrigin?.latitude);
  const [originLng, setOriginLng] = useState<number | undefined>(initialOrigin?.longitude);

  const initialDestIsGps = isGenericGpsName(initialDestination?.name);
  const [destName, setDestName] = useState(initialDestIsGps ? "" : (initialDestination?.name ?? ""));
  const [destPlaceId, setDestPlaceId] = useState(initialDestIsGps ? "" : (initialDestination?.placeId ?? ""));
  const [destLat, setDestLat] = useState<number | undefined>(initialDestination?.latitude);
  const [destLng, setDestLng] = useState<number | undefined>(initialDestination?.longitude);

  const [boardingPoint, setBoardingPoint] = useState(initialOriginIsGps ? "" : (initialOrigin?.name ?? ""));
  const [dropOffPoint, setDropOffPoint] = useState(initialDestIsGps ? "" : (initialDestination?.name ?? ""));

  const [vehicleType, setVehicleType] = useState<VehicleType>("bus");
  const [fareLow, setFareLow] = useState<number>(200);
  const [fareHigh, setFareHigh] = useState<number>(500);

  const [formError, setFormError] = useState(
    initialOriginIsGps
      ? "We couldn't detect your street name from GPS — please enter your starting point manually."
      : ""
  );

  // True for the whole submit flow (place/coordinate resolution + mutation)
  const [isResolving, setIsResolving] = useState(false);
  const submittingRef = useRef(false);

  const createRouteMutation = useMutation({
    mutationFn: createRoute,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["routes"] });
      setFormError("");
      onClose();
      if (onSuccess && data.route) {
        onSuccess(data.route);
      }
    },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { message?: string } }; message?: string };
      const msg =
        e?.response?.data?.message || e?.message || "Failed to create route";
      setFormError(msg);
    },
  });

  const isSubmitting = isResolving || createRouteMutation.isPending;
  // Escape must not close the modal mid-submit (matches the other modals).
  const dialogRef = useDialogA11y<HTMLDivElement>(true, () => {
    if (!isSubmitting) onClose();
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || createRouteMutation.isPending) return;
    setFormError("");

    const oName = originName.trim();
    const dName = destName.trim();
    const bName = boardingPoint.trim() || oName;
    const dpName = dropOffPoint.trim() || dName;

    if (!oName || !dName) {
      setFormError("Please enter both origin and destination");
      return;
    }
    if (isGenericGpsName(oName)) {
      setFormError("Please provide a specific street, bus stop, or landmark name instead of 'Current Location'.");
      return;
    }
    if (isGenericGpsName(dName)) {
      setFormError("Please provide a specific destination street or landmark name instead of 'Current Location'.");
      return;
    }
    if (isGenericGpsName(bName)) {
      setFormError("Please provide a specific boarding stop or landmark name instead of 'Current Location'.");
      return;
    }
    if (isGenericGpsName(dpName)) {
      setFormError("Please provide a specific drop-off stop or landmark name instead of 'Current Location'.");
      return;
    }
    if (fareLow <= 0 || fareHigh < fareLow) {
      setFormError("Please enter valid low and high fare amounts (high must be ≥ low)");
      return;
    }

    submittingRef.current = true;
    setIsResolving(true);
    try {
      let resolvedOriginPlaceId = originPlaceId;
      let resolvedOriginLat = originLat;
      let resolvedOriginLng = originLng;

      let resolvedDestPlaceId = destPlaceId;
      let resolvedDestLat = destLat;
      let resolvedDestLng = destLng;

      // If origin place ID is missing, attempt to resolve via backend places search
      if (!resolvedOriginPlaceId) {
        const places = await searchPlaces(oName);
        if (places.length > 0 && places[0].placeId) {
          resolvedOriginPlaceId = places[0].placeId;
        } else {
          resolvedOriginPlaceId = `place_${Date.now()}_orig`;
        }
      }

      // Ensure origin coordinates
      if (resolvedOriginLat === undefined || resolvedOriginLng === undefined) {
        if (resolvedOriginPlaceId && !resolvedOriginPlaceId.startsWith("place_")) {
          const details = await getPlaceDetails(resolvedOriginPlaceId);
          if (details) {
            resolvedOriginLat = details.lat;
            resolvedOriginLng = details.lng;
          }
        }
        if (resolvedOriginLat === undefined || resolvedOriginLng === undefined) {
          const coords = await resolveCoordinates(oName);
          if (!coords) {
            setFormError(`We couldn't locate "${oName}" on the map. Try a more specific name.`);
            return;
          }
          resolvedOriginLat = coords.lat;
          resolvedOriginLng = coords.lng;
        }
      }

      // If destination place ID is missing, attempt to resolve via backend places search
      if (!resolvedDestPlaceId) {
        const places = await searchPlaces(dName);
        if (places.length > 0 && places[0].placeId) {
          resolvedDestPlaceId = places[0].placeId;
        } else {
          resolvedDestPlaceId = `place_${Date.now()}_dest`;
        }
      }

      // Ensure destination coordinates
      if (resolvedDestLat === undefined || resolvedDestLng === undefined) {
        if (resolvedDestPlaceId && !resolvedDestPlaceId.startsWith("place_")) {
          const details = await getPlaceDetails(resolvedDestPlaceId);
          if (details) {
            resolvedDestLat = details.lat;
            resolvedDestLng = details.lng;
          }
        }
        if (resolvedDestLat === undefined || resolvedDestLng === undefined) {
          const coords = await resolveCoordinates(dName);
          if (!coords) {
            setFormError(`We couldn't locate "${dName}" on the map. Try a more specific name.`);
            return;
          }
          resolvedDestLat = coords.lat;
          resolvedDestLng = coords.lng;
        }
      }

      // Backend route.validation.js strictly allows ["bus", "keke", "taxi"]
      const safeVehicleType: VehicleType =
        vehicleType === "keke"
          ? "keke"
          : vehicleType === "taxi"
          ? "taxi"
          : "bus";

      const payload: CreateRoutePayload = {
        origin: {
          placeId: resolvedOriginPlaceId,
          name: oName,
          lat: resolvedOriginLat,
          lng: resolvedOriginLng,
        },
        destination: {
          placeId: resolvedDestPlaceId,
          name: dName,
          lat: resolvedDestLat,
          lng: resolvedDestLng,
        },
        boardingPoint: {
          name: bName,
          placeId: resolvedOriginPlaceId,
        },
        dropOffPoint: {
          name: dpName,
          placeId: resolvedDestPlaceId,
        },
        vehicleType: safeVehicleType,
        fareLow: Number(fareLow),
        fareHigh: Number(fareHigh),
      };

      await createRouteMutation.mutateAsync(payload).catch(() => {
        // Error is surfaced via the mutation's onError handler
      });
    } finally {
      submittingRef.current = false;
      setIsResolving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-route-title"
        className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl flex flex-col gap-4 animate-in fade-in zoom-in duration-150 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
          <div>
            <h2 id="create-route-title" className="text-lg font-bold text-ink m-0">
              Create New Transit Route
            </h2>
            <p className="text-xs text-ink-muted m-0 mt-0.5">
              Add a verified transit route to the community network
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-neutral-100 text-ink-soft transition-colors"
            aria-label="Close modal"
          >
            <CloseIcon />
          </button>
        </div>

        {formError && (
          <div role="alert" className="p-3 rounded-lg bg-red-50 text-red-600 text-xs font-medium border border-red-100">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <TextInput
            label="Origin (Starting Point)"
            data-autofocus
            placeholder="e.g. Ojota, Oshodi, Maryland"
            value={originName}
            onChange={(e) => {
              setOriginName(e.target.value);
              // Edited text no longer matches the pre-filled place — drop stale coords too
              setOriginPlaceId("");
              if (!initialOriginIsGps) {
                // (GPS-detected coords stay valid; the user is only naming the spot)
                setOriginLat(undefined);
                setOriginLng(undefined);
              }
            }}
            required
          />

          <TextInput
            label="Destination (Ending Point)"
            placeholder="e.g. CMS, Ikeja, Lekki Phase 1"
            value={destName}
            onChange={(e) => {
              setDestName(e.target.value);
              setDestPlaceId("");
              if (!initialDestIsGps) {
                setDestLat(undefined);
                setDestLng(undefined);
              }
            }}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextInput
              label="Boarding Stop / Park"
              placeholder="e.g. Main Terminal Gate 1"
              value={boardingPoint}
              onChange={(e) => setBoardingPoint(e.target.value)}
              required
            />

            <TextInput
              label="Drop-off Stop / Landmark"
              placeholder="e.g. Under Bridge Roundabout"
              value={dropOffPoint}
              onChange={(e) => setDropOffPoint(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 px-1">
              Vehicle Type
            </label>
            <div className="bg-gray-50 rounded-lg px-4 py-3.5 border border-gray-200">
              <select
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value as VehicleType)}
                className="w-full bg-transparent text-gray-900 text-sm outline-none capitalize cursor-pointer"
              >
                <option value="bus">Bus</option>
                <option value="keke">Keke</option>
                <option value="taxi">Taxi</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <TextInput
              label="Fare Low (₦)"
              type="number"
              min="1"
              value={fareLow}
              onChange={(e) => setFareLow(Number(e.target.value))}
              required
            />

            <TextInput
              label="Fare High (₦)"
              type="number"
              min="1"
              value={fareHigh}
              onChange={(e) => setFareHigh(Number(e.target.value))}
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-neutral-100 mt-1">
            <SecondaryButton onClick={onClose} width="auto">
              Cancel
            </SecondaryButton>
            <PrimaryButton
              type="submit"
              disabled={isSubmitting}
              width="auto"
            >
              {isResolving && !createRouteMutation.isPending
                ? "Locating…"
                : isSubmitting
                ? "Creating…"
                : "Create Route"}
            </PrimaryButton>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateRouteModal;

