import type { RefObject } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

/** The member's initial with an arrow; on a phone, three bars that turn into a cross. */
export function AccountMenuButton({
  ref,
  isOpen,
  panelId,
  initial,
  onClick,
}: {
  ref: RefObject<HTMLButtonElement | null>;
  isOpen: boolean;
  panelId: string;
  initial: string;
  onClick: () => void;
}) {
  return (
    <Button
      ref={ref}
      type="button"
      variant="quiet"
      className="h-10 gap-1.5 px-1.5 max-sm:-mr-2.5"
      aria-expanded={isOpen}
      aria-controls={panelId}
      aria-label="Menu et compte"
      onClick={onClick}
    >
      <span
        className="hidden size-8 place-items-center rounded-full border border-copper heading text-[17px] leading-none sm:grid"
        aria-hidden
      >
        {initial}
      </span>
      <svg viewBox="0 0 24 24" className="mx-1 size-6 sm:hidden" {...STROKE}>
        <path d={isOpen ? "m6 6 12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} />
      </svg>
      <svg
        viewBox="0 0 12 12"
        className={cn(
          "hidden size-3 transition-transform duration-150 sm:block",
          isOpen && "rotate-180",
        )}
        {...STROKE}
      >
        <path d="m2.5 4.5 3.5 3.5 3.5-3.5" />
      </svg>
    </Button>
  );
}
