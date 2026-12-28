"use client";
import { cn } from "@/lib/cn";

import { RoundButton } from "./round-button";

/** In em: the buttons follow the text they sit in. */
const BUTTON_SIZE = "size-[0.9em]";

/** A number between a minus and a plus button. */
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
    <span className={cn("whitespace-nowrap", className)} role="group" aria-label={name}>
      <RoundButton
        className={BUTTON_SIZE}
        label={decrementLabel}
        isAtLimit={value === 0}
        sign="minus"
        onClick={() => onChange(Math.max(0, value - 1))}
      />
      <output className="mx-2 inline-block min-w-[1.1ch] border-b-2 border-copper text-center font-medium lining-nums tabular-nums">
        {value}
      </output>
      <RoundButton
        className={BUTTON_SIZE}
        label={incrementLabel}
        isAtLimit={value === max}
        sign="plus"
        onClick={() => onChange(Math.min(max, value + 1))}
      />
    </span>
  );
}
