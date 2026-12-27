"use client";
import { cn } from "@/lib/cn";

import styles from "./stepper.module.css";

/** A number between a minus and a plus button. At a limit the button fades but keeps the keyboard focus. */
export function Stepper({
  value,
  onChange,
  max,
  name,
  decrementLabel,
  incrementLabel,
  className,
}: {
  value: number;
  onChange: (value: number) => void;
  max: number;
  name: string;
  decrementLabel: string;
  incrementLabel: string;
  className?: string;
}) {
  return (
    <span className={cn(styles.stepper, className)} role="group" aria-label={name}>
      <button
        type="button"
        className={styles.button}
        aria-label={decrementLabel}
        aria-disabled={value === 0}
        onClick={() => onChange(Math.max(0, value - 1))}
      >
        <svg viewBox="0 0 12 12" aria-hidden>
          <path d="M3 6h6" />
        </svg>
      </button>
      <output className={styles.value}>{value}</output>
      <button
        type="button"
        className={styles.button}
        aria-label={incrementLabel}
        aria-disabled={value === max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <svg viewBox="0 0 12 12" aria-hidden>
          <path d="M3 6h6M6 3v6" />
        </svg>
      </button>
    </span>
  );
}
