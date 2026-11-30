import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../contexts/AuthContext";
import {
  getSubscriptionStatus,
  openPaystackCheckout,
  verifyPayment,
  type PlanKey,
  type SubscriptionStatusResponse,
} from "../services/payment";

export const SUBSCRIPTION_QUERY_KEY = ["business", "subscription"] as const;

/**
 * Shared GET /api/subscription/status query (key ["business","subscription"]).
 * `isActive` is true for a paid or trial subscription that unlocks Pro features.
 */
export function useSubscriptionStatus() {
  const { session } = useAuth();
  const query = useQuery<SubscriptionStatusResponse>({
    queryKey: SUBSCRIPTION_QUERY_KEY,
    queryFn: getSubscriptionStatus,
    enabled: !!session?.token,
  });
  const status = query.data?.subscription?.status ?? null;
  return {
    ...query,
    status,
    isActive: status === "active" || status === "trial",
  };
}

interface CheckoutCallbacks {
  /** Called once payment is confirmed by the backend. */
  onVerified: () => void;
  onCancel?: () => void;
  onError?: (message: string) => void;
}

/**
 * Paystack checkout + verification state machine.
 *
 * Success is only reported after GET /payments/verify/:reference succeeds, or
 * when a fresh subscription-status fetch shows the plan is active (e.g. the
 * reference had already been verified by a webhook). Otherwise `verifyError`
 * and `pendingReference` are set so the caller can offer "Retry verification".
 */
export function useSubscriptionCheckout({ onVerified, onCancel, onError }: CheckoutCallbacks) {
  const queryClient = useQueryClient();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [pendingReference, setPendingReference] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  // Keep the latest callbacks without re-creating the handlers below.
  const callbacksRef = useRef({ onVerified, onCancel, onError });
  useEffect(() => {
    callbacksRef.current = { onVerified, onCancel, onError };
  });

  const verify = useCallback(
    async (reference: string) => {
      setIsVerifying(true);
      setVerifyError(null);
      setPendingReference(reference);
      let confirmed = false;
      let failureMessage = "We couldn't confirm your payment yet.";

      try {
        const res = await verifyPayment(reference);
        confirmed = res.success === true;
        if (!confirmed && res.message) failureMessage = res.message;
      } catch (err) {
        if (err instanceof Error && err.message) failureMessage = err.message;
      }

      if (!confirmed) {
        // The reference may already have been applied (webhook / earlier verify).
        // Ask the server rather than guessing from the error text.
        try {
          const fresh = await queryClient.fetchQuery({
            queryKey: SUBSCRIPTION_QUERY_KEY,
            queryFn: getSubscriptionStatus,
            staleTime: 0,
          });
          confirmed = fresh.subscription?.status === "active";
        } catch {
          // fall through to error state
        }
      }

      await queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_QUERY_KEY });
      setIsVerifying(false);
      setIsProcessing(false);

      if (confirmed) {
        setPendingReference(null);
        callbacksRef.current.onVerified();
      } else {
        console.info("[BTBS] Unverified Paystack reference:", reference);
        setVerifyError(failureMessage);
      }
    },
    [queryClient]
  );

  const startCheckout = useCallback(
    async (plan: PlanKey) => {
      setIsProcessing(true);
      setVerifyError(null);
      setPendingReference(null);
      await openPaystackCheckout({
        plan,
        onSuccess: (reference) => {
          void verify(reference);
        },
        onCancel: () => {
          setIsProcessing(false);
          callbacksRef.current.onCancel?.();
        },
        onError: (err) => {
          setIsProcessing(false);
          callbacksRef.current.onError?.(err.message || "Could not start checkout. Please try again.");
        },
      });
    },
    [verify]
  );

  const retryVerify = useCallback(() => {
    if (pendingReference) void verify(pendingReference);
  }, [pendingReference, verify]);

  return {
    startCheckout,
    retryVerify,
    isProcessing: isProcessing || isVerifying,
    isVerifying,
    pendingReference,
    verifyError,
  };
}

/**
 * setTimeout that is cleared on unmount (and when re-scheduled).
 * Returns a stable `schedule(fn, ms)` function.
 */
export function useSafeTimeout() {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    []
  );
  return useCallback((fn: () => void, ms: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(fn, ms);
  }, []);
}
