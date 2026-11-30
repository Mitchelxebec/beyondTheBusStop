import React, { useState } from "react";
import { useDialogA11y } from "../hooks/useDialogA11y";
import { X, AlertCircle } from "lucide-react";
import { createConfirmation } from "../services/confirmations";
import type { CreateConfirmationResponse } from "../types/confirmations";
import PrimaryButton from "./PrimaryButton";

interface ConfirmRouteModalProps {
  isOpen: boolean;
  onClose: () => void;
  routeId: string;
  originName?: string;
  destName?: string;
  initialFare?: number;
  onSuccess?: (response: CreateConfirmationResponse) => void;
}

/** 1–5 rating as a row of tappable numbers */
const Scale = ({
  value,
  onChange,
  low,
  high,
  name,
}: {
  value: number | null;
  onChange: (v: number) => void;
  low: string;
  high: string;
  name: string;
}) => (
  <div>
    <div className="grid grid-cols-5 gap-1.5" role="radiogroup" aria-label={name}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          onClick={() => onChange(n)}
          className={`h-11 rounded-xl border text-[15px] font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-95 ${
            value === n ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink-faint"
          }`}
        >
          {n}
        </button>
      ))}
    </div>
    <div className="mt-1.5 flex justify-between text-xs text-ink-muted">
      <span>{low}</span>
      <span>{high}</span>
    </div>
  </div>
);

/**
 * The form is mounted only while open, so its state is initialised once per
 * open transition (initialFare changes while open don't wipe user input).
 */
export const ConfirmRouteModal: React.FC<ConfirmRouteModalProps> = (props) =>
  props.isOpen ? <ConfirmRouteModalContent {...props} /> : null;

const ConfirmRouteModalContent: React.FC<ConfirmRouteModalProps> = ({
  onClose,
  routeId,
  originName,
  destName,
  initialFare,
  onSuccess,
}) => {
  // 1. Form state
  const [confirmedFare, setConfirmedFare] = useState<string>(() =>
    typeof initialFare === "number" && !isNaN(initialFare) && initialFare > 0
      ? String(initialFare)
      : ""
  );
  const [fareFairness, setFareFairness] = useState<number | null>(null);
  const [everOvercharged, setEverOvercharged] = useState<boolean | null>(null);
  const [easeFindingTransport, setEaseFindingTransport] = useState<number | null>(null);
  const [notes, setNotes] = useState<string>("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const dialogRef = useDialogA11y<HTMLDivElement>(true, () => {
    if (!isSubmitting) onClose();
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const numericFare = Number(confirmedFare);
    if (isNaN(numericFare) || numericFare < 0 || confirmedFare.trim() === "") {
      setErrorMessage("Please enter a valid fare amount (₦).");
      return;
    }

    if (fareFairness === null) {
      setErrorMessage("Please rate the fairness of the fare you paid.");
      return;
    }

    if (everOvercharged === null) {
      setErrorMessage("Please indicate if you were overcharged on this trip.");
      return;
    }

    if (easeFindingTransport === null) {
      setErrorMessage("Please select how easy it was to find / board transport.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await createConfirmation(routeId, {
        routeId,
        confirmedFare: numericFare,
        fareFairness,
        everOvercharged,
        easeFindingTransport,
        notes: notes.trim() ? notes.trim() : undefined,
      });

      if (onSuccess) {
        onSuccess(response);
      }
      onClose();
    } catch (err: unknown) {
      // Prioritize verbatim backend message (including 429 cooldowns and 400 validation errors)
      const e = err as { response?: { data?: { message?: string } }; message?: string };
      const backendMessage =
        e?.response?.data?.message ||
        e?.message ||
        "Unable to submit confirmation. Please check your connection and try again.";

      setErrorMessage(backendMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick-pick amounts around the current typical fare (rounded to ₦50)
  const quickFares =
    typeof initialFare === "number" && initialFare > 0
      ? Array.from(new Set([initialFare - 100, initialFare - 50, initialFare, initialFare + 50, initialFare + 100]))
          .map((f) => Math.round(f / 50) * 50)
          .filter((f, i, all) => f > 0 && all.indexOf(f) === i)
      : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-route-modal-title"
        className="flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 px-5 pb-2 pt-3 sm:px-6 sm:pt-5">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line sm:hidden" aria-hidden="true" />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="confirm-route-modal-title" className="text-xl font-semibold tracking-tight text-ink">
                How was your trip?
              </h2>
              {(originName || destName) && (
                <p className="mt-0.5 truncate text-sm text-ink-muted">
                  {originName || "Origin"} → {destName || "Destination"}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              aria-label="Close"
              className="-mr-1 rounded-full p-2 text-ink-faint transition-colors hover:bg-surface hover:text-ink"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col" noValidate>
          <div className="flex-1 space-y-6 overflow-y-auto px-5 pb-4 pt-3 sm:px-6">
            {/* Fare */}
            <section>
              <label htmlFor="confirmed-fare" className="text-sm font-semibold text-ink">
                What did you pay?
              </label>
              <div className="mt-2 flex h-16 items-center gap-2 rounded-2xl border border-line bg-white px-4 transition-[border-color,box-shadow] focus-within:border-ink focus-within:ring-4 focus-within:ring-ink/5">
                <span className="text-2xl font-semibold text-ink-faint">₦</span>
                <input
                  id="confirmed-fare"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={50}
                  value={confirmedFare}
                  onChange={(e) => setConfirmedFare(e.target.value)}
                  placeholder="0"
                  className="h-full w-full min-w-0 bg-transparent text-[28px] font-semibold tracking-tight text-ink outline-none placeholder:text-ink-faint"
                />
              </div>
              {quickFares.length > 0 && (
                <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto">
                  {quickFares.map((fare) => (
                    <button
                      key={fare}
                      type="button"
                      onClick={() => setConfirmedFare(String(fare))}
                      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                        Number(confirmedFare) === fare
                          ? "border-ink bg-ink text-white"
                          : "border-line bg-white text-ink-soft hover:border-ink-faint"
                      }`}
                    >
                      ₦{fare.toLocaleString()}
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Fairness */}
            <section>
              <p className="mb-2 text-sm font-semibold text-ink">Was it a fair price?</p>
              <Scale name="Fare fairness" value={fareFairness} onChange={setFareFairness} low="Too high" high="Great value" />
            </section>

            {/* Overcharged */}
            <section>
              <p className="mb-2 text-sm font-semibold text-ink">Did anyone overcharge you?</p>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Overcharged">
                {[
                  { value: false, label: "No" },
                  { value: true, label: "Yes, I was" },
                ].map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    role="radio"
                    aria-checked={everOvercharged === option.value}
                    onClick={() => setEverOvercharged(option.value)}
                    className={`h-11 rounded-xl border text-[15px] font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] ${
                      everOvercharged === option.value
                        ? option.value
                          ? "border-danger bg-danger-50 text-danger"
                          : "border-ink bg-ink text-white"
                        : "border-line bg-white text-ink hover:border-ink-faint"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Ease */}
            <section>
              <p className="mb-2 text-sm font-semibold text-ink">How easy was it to get a bus?</p>
              <Scale name="Ease of finding transport" value={easeFindingTransport} onChange={setEaseFindingTransport} low="Long wait" high="Straight on" />
            </section>

            {/* Notes */}
            <details className="group">
              <summary className="cursor-pointer list-none text-sm font-medium text-ink-soft hover:text-ink">
                <span className="underline underline-offset-4">Add a note</span> <span className="text-ink-faint">(optional)</span>
              </summary>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={500}
                rows={3}
                placeholder="e.g. Conductor charged extra after 7pm"
                className="mt-2 w-full resize-none rounded-xl border border-line bg-white px-3.5 py-3 text-[15px] text-ink outline-none placeholder:text-ink-faint focus:border-ink focus:ring-4 focus:ring-ink/5"
              />
            </details>
          </div>

          {/* Footer */}
          <div className="shrink-0 border-t border-line bg-white px-5 pt-3 safe-bottom sm:px-6 sm:pb-5">
            {errorMessage && (
              <p role="alert" className="mb-3 flex items-start gap-2 rounded-xl bg-danger-50 px-3.5 py-2.5 text-sm text-danger">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {errorMessage}
              </p>
            )}
            <PrimaryButton type="submit" width="full" disabled={isSubmitting}>
              {isSubmitting ? "Submitting…" : "Confirm fare"}
            </PrimaryButton>
            <p className="mt-2 text-center text-xs text-ink-muted">Your answer updates the fare for every rider on this route.</p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ConfirmRouteModal;
