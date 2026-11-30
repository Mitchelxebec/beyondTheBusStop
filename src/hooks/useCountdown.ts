import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Seconds countdown that starts on mount and can be restarted.
 * The interval is cleared when it reaches 0 and on unmount.
 */
export function useCountdown(seconds: number) {
  const [countdown, setCountdown] = useState(seconds);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const start = useCallback(() => {
    stop();
    timerRef.current = setInterval(() => {
      setCountdown(s => {
        if (s <= 1) { stop(); return 0; }
        return s - 1;
      });
    }, 1000);
  }, []);

  const restart = useCallback(() => {
    setCountdown(seconds);
    start();
  }, [seconds, start]);

  useEffect(() => {
    start();
    return stop;
  }, [start]);

  return { countdown, restart };
}
