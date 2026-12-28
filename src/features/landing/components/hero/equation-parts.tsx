import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

// A step is a grid: on a wide screen the operator and the amount, over the label; on a narrow one a line of a
// statement, with the label on the left and the amounts aligned on the right.
export const STEP_GRID =
  "grid animate-rise-in grid-cols-[minmax(0,1fr)_auto_auto] items-baseline justify-start gap-x-[0.55rem] lg:grid-cols-[auto_auto] lg:items-stretch";

const AMOUNT_SIZE = "text-[1.375rem] leading-[1.15] lg:text-[clamp(1.375rem,2.1vw,2.125rem)]";

export const Operator = ({ className, children }: { className?: string; children: string }) => (
  <span
    className={cn(
      "col-start-2 row-start-1 heading whitespace-nowrap text-accent lg:col-start-1",
      AMOUNT_SIZE,
      className,
    )}
    aria-hidden
  >
    {children}
  </span>
);

export const StepAmount = ({
  isChanged,
  children,
}: {
  isChanged: boolean;
  children: ReactNode;
}) => (
  <span
    className={cn(
      "col-start-3 row-start-1 numeral font-medium tracking-[-0.01em] whitespace-nowrap transition-[color] duration-300 ease-[ease-out] max-lg:min-w-[8ch] max-lg:text-right lg:col-start-2",
      AMOUNT_SIZE,
      isChanged && "text-accent",
    )}
  >
    {children}
  </span>
);

/** Two lines are reserved on a wide screen: a label that wraps shifts nothing. */
export const StepLabel = ({
  isChanged,
  className,
  children,
}: {
  isChanged?: boolean;
  className?: string;
  children: ReactNode;
}) => (
  <span
    className={cn(
      "col-start-1 row-start-1 text-[1rem] leading-[1.3] text-muted transition-[color] duration-300 ease-[ease-out] lg:col-start-2 lg:row-start-2 lg:mt-[0.35rem] lg:min-h-[2.6em] lg:max-w-[19ch] lg:text-[0.9375rem]",
      isChanged && "text-accent",
      className,
    )}
  >
    {children}
  </span>
);
