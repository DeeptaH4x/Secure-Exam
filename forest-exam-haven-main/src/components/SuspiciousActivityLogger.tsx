import { useEffect, useRef } from "react";
import { useApp } from "@/context/AppContext";

const BLUR_DEBOUNCE_MS = 2500;

/**
 * No UI — registers blur / tab visibility listeners for suspicious-activity logging.
 */
export default function SuspiciousActivityLogger() {
  const { isLoggedIn, logSuspiciousActivity } = useApp();
  const lastBlurLog = useRef(0);

  useEffect(() => {
    if (!isLoggedIn) return;

    const onBlur = () => {
      const now = Date.now();
      if (now - lastBlurLog.current < BLUR_DEBOUNCE_MS) return;
      lastBlurLog.current = now;
      logSuspiciousActivity("Window blur");
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        logSuspiciousActivity("Tab switch / Document hidden");
      }
    };

    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [isLoggedIn, logSuspiciousActivity]);

  return null;
}
