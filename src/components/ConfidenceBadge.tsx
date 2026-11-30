import type { ConfidenceLevel } from "../types/routes";

interface ConfidenceBadgeProps {
  level: ConfidenceLevel;
  /**
   * Optional variant:
   * - "default" (Figma node 178:248): Uppercase block badge (e.g. HIGH CONFIDENCE)
   * - "pill": Rounded pill badge with dot indicator
   */
  variant?: "default" | "pill";
  className?: string;
}

const STYLES: Record<ConfidenceLevel, { chip: string; dot: string }> = {
  High:        { chip: "bg-brand-50 text-brand-700", dot: "bg-brand-500" },
  Medium:      { chip: "bg-amber-50 text-amber-800", dot: "bg-amber-500" },
  Low:         { chip: "bg-danger-50 text-danger", dot: "bg-danger" },
  Unconfirmed: { chip: "bg-surface text-ink-muted", dot: "bg-ink-faint" },
};

/** Confidence level as a small chip with a coloured dot (High · Medium · Unconfirmed). */
export const ConfidenceBadge = ({ level, variant = "default", className = "" }: ConfidenceBadgeProps) => {
  const normalized: ConfidenceLevel = (level as string) === "Moderate" ? "Medium" : level || "Unconfirmed";
  const s = STYLES[normalized] ?? STYLES.Unconfirmed;
  const label = normalized === "Unconfirmed" ? "Unconfirmed" : `${normalized} confidence`;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${s.chip} ${
        variant === "pill" ? "px-2.5 py-1 text-xs" : "px-2 py-0.5 text-[11px]"
      } ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {label}
    </span>
  );
};

export default ConfidenceBadge;
