import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/** The one figure that matters in a panel, underlined twice like the total of an account. Announced when it changes. */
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
    <div className="border-b border-rule pb-[22px]" aria-live="polite">
      <div
        className={cn(
          "mb-2 inline-block border-b-4 border-double border-current pb-1.5 numeral text-[clamp(40px,3.4vw,52px)] leading-none font-medium tracking-[-0.02em]",
          figureClassName,
        )}
      >
        {figure}
      </div>
      <div className="mb-2.5 text-[14px] text-muted">{caption}</div>
      {children}
    </div>
  );
}
