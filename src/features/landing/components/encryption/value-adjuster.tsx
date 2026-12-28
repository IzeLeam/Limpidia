import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export const ValueAdjuster = ({
  className,
  onChange,
  children,
}: {
  className?: string;
  onChange: (direction: 1 | -1) => void;
  children: ReactNode;
}) => (
  <span className={cn("flex items-center gap-2 md:gap-3", className)}>
    <RoundButton label="Diminuer" path="M3 6h6" onClick={() => onChange(-1)} />
    <output className="min-w-[5.25rem] text-center numeral text-[clamp(1.375rem,2vw,1.75rem)] font-medium whitespace-nowrap md:min-w-[6.5rem]">
      {children}
    </output>
    <RoundButton label="Augmenter" path="M3 6h6M6 3v6" onClick={() => onChange(1)} />
  </span>
);

/** `after:` gives a larger touch area than what is drawn. */
const RoundButton = ({
  label,
  path,
  onClick,
}: {
  label: string;
  path: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    className="relative grid size-[30px] cursor-pointer place-items-center rounded-full border border-[#cbbda7] text-[#8e5229] transition-[background-color,border-color] duration-150 ease-[ease] after:absolute after:-inset-[7px] hover:border-ink hover:bg-[#f6e8da] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e6b4a]"
    aria-label={label}
    onClick={onClick}
  >
    <svg
      viewBox="0 0 12 12"
      className="w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      aria-hidden
    >
      <path d={path} />
    </svg>
  </button>
);
