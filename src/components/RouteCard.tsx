import { ArrowRight, Bus, CarTaxiFront, ChevronRight } from "lucide-react";
import ConfidenceBadge from "./ConfidenceBadge";
import { getRoutePlaceName, formatFareRange, formatTimeAgo, type Route } from "../types/routes";

export interface RouteCardProps {
  route: Route;
  onSelect: (route: Route) => void;
  /** "home": compact row for lists. "search": roomier card with stop line for results. */
  variant?: "home" | "search";
  /** Optional badge text shown alongside details (e.g. "Created by you") */
  badgeText?: string;
  /** @deprecated kept for older call sites; no longer drawn */
  showAccentBar?: boolean;
  className?: string;
}

const VehicleIcon = ({ type }: { type?: string }) =>
  type === "taxi" ? <CarTaxiFront className="h-4 w-4" /> : <Bus className="h-4 w-4" />;

const vehicleLabel = (type?: string) =>
  type === "bus" ? "Danfo" : type ? type.charAt(0).toUpperCase() + type.slice(1) : "Bus";

/**
 * Route summary used in lists. Same information in the same place every time:
 * route, fare (the thing people came for), then vehicle, confidence and age.
 */
export const RouteCard = ({ route, onSelect, variant = "home", badgeText, className = "" }: RouteCardProps) => {
  const originName = getRoutePlaceName(route.origin);
  const destName = getRoutePlaceName(route.destination);
  const fare = formatFareRange(route.fareLow, route.fareHigh);
  const updated = route.lastConfirmedAt ?? route.createdAt;

  const meta = (
    <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-ink-muted">
      <span className="inline-flex items-center gap-1 font-medium text-ink-soft">
        <VehicleIcon type={route.vehicleType} /> {vehicleLabel(route.vehicleType)}
      </span>
      <ConfidenceBadge level={route.confidenceLevel} />
      {updated && <span>{formatTimeAgo(updated)}</span>}
      {badgeText && (
        <span className="rounded-full bg-surface px-2 py-0.5 font-medium text-ink-soft">{badgeText}</span>
      )}
    </div>
  );

  if (variant === "search") {
    return (
      <button
        type="button"
        onClick={() => onSelect(route)}
        className={`group w-full rounded-2xl border border-line bg-white p-4 text-left transition-[border-color,box-shadow,transform] duration-200 hover:border-ink-faint hover:shadow-[0_12px_30px_-18px_rgba(17,24,39,0.35)] active:scale-[0.995] sm:p-5 ${className}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 gap-3">
            <div className="flex flex-col items-center pt-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-ink bg-white" />
              <span className="my-1 h-6 w-0.5 rounded bg-line" />
              <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">{originName}</p>
              <p className="mt-3 truncate font-semibold text-ink">{destName}</p>
            </div>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-lg font-semibold tracking-tight text-ink">{fare}</p>
            <p className="text-xs text-ink-muted">typical fare</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
          {meta}
          <ChevronRight className="h-5 w-5 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5" />
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(route)}
      aria-label={`${originName} to ${destName}, ${fare}`}
      className={`group w-full rounded-2xl border border-line bg-white p-4 text-left transition-[border-color,box-shadow] duration-200 hover:border-ink-faint hover:shadow-[0_10px_24px_-18px_rgba(17,24,39,0.35)] ${className}`}
    >
      <div className="flex items-center gap-2">
        <p className="flex min-w-0 flex-1 items-center gap-1.5 font-semibold text-ink">
          <span className="truncate">{originName}</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-faint" aria-hidden="true" />
          <span className="truncate">{destName}</span>
        </p>
        <ChevronRight className="h-5 w-5 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5" />
      </div>
      <div className="mt-2 flex items-end justify-between gap-3">
        {meta}
        <p className="shrink-0 font-semibold tracking-tight text-ink">{fare}</p>
      </div>
    </button>
  );
};

export default RouteCard;
