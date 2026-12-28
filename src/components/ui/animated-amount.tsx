"use client";
import { useEffect, useRef, useState } from "react";

import { formatEuros } from "@/lib/format";
import { prefersReducedMotion } from "@/lib/prefers-reduced-motion";

const DURATION_MS = 450;

const easeOut = (progress: number) => 1 - (1 - progress) ** 3;

/** An amount that runs from its former value to the new one. Screen readers only hear the final one. */
export function AnimatedAmount({ value, from = value }: { value: number; from?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const displayed = useRef(from);
  // React writes this text only once: the animation takes over from there
  const [initialAmount] = useState(from);

  useEffect(() => {
    const element = ref.current;
    const startAmount = displayed.current;
    if (!element || startAmount === value) return;
    if (prefersReducedMotion()) {
      displayed.current = value;
      element.textContent = formatEuros(value);
      element.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
      return;
    }
    const startTime = performance.now();
    let frame = 0;
    const step = (time: number) => {
      const progress = Math.min(1, (time - startTime) / DURATION_MS);
      displayed.current =
        progress < 1 ? startAmount + (value - startAmount) * easeOut(progress) : value;
      element.textContent = formatEuros(displayed.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <>
      <span className="sr-only">{formatEuros(value)}</span>
      <span ref={ref} aria-hidden>
        {formatEuros(initialAmount)}
      </span>
    </>
  );
}
