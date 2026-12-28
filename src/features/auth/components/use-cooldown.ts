"use client";
import { useEffect, useState } from "react";

/**
 * Seconds left before an action is allowed again, and a function that starts the wait over. Runs from the first render.
 * Counted from a deadline, so that background tabs (which throttle timers) still show the right number.
 */
export function useCooldown(seconds: number) {
  const [now, setNow] = useState(() => Date.now());
  const [deadline, setDeadline] = useState(now + seconds * 1000);

  useEffect(() => {
    const tick = () => {
      setNow(Date.now());
      if (Date.now() >= deadline) clearInterval(timer);
    };
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [deadline]);

  function restart() {
    const start = Date.now();
    setNow(start);
    setDeadline(start + seconds * 1000);
  }

  return [Math.max(0, Math.ceil((deadline - now) / 1000)), restart] as const;
}
