import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/** A figure underlined twice, like the total of an account. */
export function TotalFigure({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      // The line height comes last: a font size after it would cancel it
      className={cn(
        "inline-block border-b-4 border-double border-current pb-1.5 numeral text-5xl font-medium tracking-tight",
        className,
        "leading-none",
      )}
    >
      {children}
    </div>
  );
}
