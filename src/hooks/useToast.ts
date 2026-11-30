import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Small toast-state hook. Showing a new toast clears the previous timer,
 * and any pending timer is cleared on unmount.
 */
export function useToast(durationMs = 3000) {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const showToast = useCallback(
    (message: string, duration = durationMs) => {
      clearTimer();
      setToastMessage(message);
      timerRef.current = setTimeout(() => {
        setToastMessage(null);
        timerRef.current = null;
      }, duration);
    },
    [durationMs]
  );

  const hideToast = useCallback(() => {
    clearTimer();
    setToastMessage(null);
  }, []);

  useEffect(() => clearTimer, []);

  return { toastMessage, showToast, hideToast };
}
