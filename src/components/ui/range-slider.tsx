import type { CSSProperties } from "react";

import { cn } from "@/lib/cn";
import { formatEuros } from "@/lib/format";

// Copper up to the thumb, a light rule after. Each browser has its own pseudo-elements, and drops a rule that names
// those of another: the two lists cannot be merged.
const WEBKIT_TRACK =
  "[&::-webkit-slider-runnable-track]:h-0.5 [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--accent)_var(--filled),var(--rule)_0)]";
const WEBKIT_THUMB =
  "[&::-webkit-slider-thumb]:-mt-[7px] [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-copper [&::-webkit-slider-thumb]:bg-surface [&::-webkit-slider-thumb]:transition-[scale,background-color] [&::-webkit-slider-thumb]:duration-150 hover:[&::-webkit-slider-thumb]:scale-125 hover:[&::-webkit-slider-thumb]:bg-accent-wash focus-visible:[&::-webkit-slider-thumb]:ring-3 focus-visible:[&::-webkit-slider-thumb]:ring-sage active:[&::-webkit-slider-thumb]:scale-125 active:[&::-webkit-slider-thumb]:bg-accent-wash";
const FIREFOX_TRACK =
  "[&::-moz-range-progress]:h-0.5 [&::-moz-range-progress]:bg-copper [&::-moz-range-track]:h-0.5 [&::-moz-range-track]:bg-rule";
const FIREFOX_THUMB =
  "[&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-copper [&::-moz-range-thumb]:bg-surface [&::-moz-range-thumb]:transition-[scale,background-color] [&::-moz-range-thumb]:duration-150 hover:[&::-moz-range-thumb]:scale-125 hover:[&::-moz-range-thumb]:bg-accent-wash focus-visible:[&::-moz-range-thumb]:ring-3 focus-visible:[&::-moz-range-thumb]:ring-sage active:[&::-moz-range-thumb]:scale-125 active:[&::-moz-range-thumb]:bg-accent-wash";

/** An amount in euros on a rail, drawn over the underline of its positioned parent. */
export function RangeSlider({
  value,
  onChange,
  min = 0,
  max,
  step,
  label,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max: number;
  step: number;
  label: string;
}) {
  const position = Math.min(max, Math.max(min, value));
  return (
    <input
      type="range"
      className={cn(
        "absolute inset-x-0 -bottom-3 h-6 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none",
        WEBKIT_TRACK,
        WEBKIT_THUMB,
        FIREFOX_TRACK,
        FIREFOX_THUMB,
      )}
      min={min}
      max={max}
      step={step}
      value={position}
      aria-label={label}
      aria-valuetext={formatEuros(value)}
      style={{ "--filled": `${((position - min) / (max - min)) * 100}%` } as CSSProperties}
      onChange={(event) => onChange(Number(event.target.value))}
    />
  );
}
