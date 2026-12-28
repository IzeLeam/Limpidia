"use client";
import { cn } from "@/lib/cn";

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
    <span className={cn("whitespace-nowrap", className)} role="group" aria-label={name}>
      <StepButton
        label={decrementLabel}
        isAtLimit={value === 0}
        path="M3 6h6"
        onClick={() => onChange(Math.max(0, value - 1))}
      />
      <output className="mx-[0.22em] inline-block min-w-[1.1ch] border-b-2 border-copper px-[0.08em] text-center font-medium lining-nums tabular-nums">
        {value}
      </output>
      <StepButton
        label={incrementLabel}
        isAtLimit={value === max}
        path="M3 6h6M6 3v6"
        onClick={() => onChange(Math.min(max, value + 1))}
      />
    </span>
  );
}

/** Sized in em: it follows the text it sits in. The touch area is larger than what is drawn. */
function StepButton({
  label,
  isAtLimit,
  path,
  onClick,
}: {
  label: string;
  isAtLimit: boolean;
  path: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="relative inline-grid size-[0.9em] cursor-pointer place-items-center rounded-full border border-field-border align-middle text-accent transition-[background-color,border-color,opacity] duration-150 after:absolute after:-inset-[0.35em] not-aria-disabled:hover:border-foreground not-aria-disabled:hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sage aria-disabled:cursor-default aria-disabled:opacity-35"
      aria-label={label}
      aria-disabled={isAtLimit}
      onClick={onClick}
    >
      <svg
        viewBox="0 0 12 12"
        className="size-3/5 fill-none stroke-current"
        strokeWidth={1.6}
        strokeLinecap="round"
        aria-hidden
      >
        <path d={path} />
      </svg>
    </button>
  );
}
