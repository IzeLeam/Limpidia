import type { CSSProperties } from "react";

import { formatEuros } from "@/lib/format";

import styles from "./range-slider.module.css";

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
      className={styles.slider}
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
