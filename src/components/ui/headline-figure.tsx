import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { TotalFigure } from "./total-figure";

/** The one figure that matters in a panel. Announced when it changes. */
export function HeadlineFigure({
  figure,
  caption,
  figureClassName,
  children,
}: {
  figure: ReactNode;
  caption: string;
  figureClassName?: string;
  children?: ReactNode;
}) {
  return (
    <div className="border-b border-rule pb-6" aria-live="polite">
      <TotalFigure className={cn("mb-2", figureClassName)}>{figure}</TotalFigure>
      <div className="mb-2.5 text-sm text-muted">{caption}</div>
      {children}
    </div>
  );
}
