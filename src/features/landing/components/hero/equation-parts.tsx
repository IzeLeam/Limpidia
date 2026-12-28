import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

// A step is a grid: on a wide screen the operator and the amount, over the label; on a narrow one a line of a
// statement, with the label on the left and the amounts aligned on the right.
export const STEP_GRID =
  "grid animate-rise-in grid-cols-[minmax(0,1fr)_auto_auto] items-baseline justify-start gap-x-2 lg:grid-cols-[auto_auto] lg:items-stretch";

const AMOUNT_SIZE = "text-2xl leading-tight lg:text-2xl xl:text-3xl";

/** `className`: its size, that of the amounts unless said otherwise. */
export const Operator = ({
  className = AMOUNT_SIZE,
  children,
}: {
  className?: string;
  children: string;
}) => (
  <span
    className={cn(
      "col-start-2 row-start-1 heading whitespace-nowrap text-accent lg:col-start-1",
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
      "col-start-3 row-start-1 numeral font-medium whitespace-nowrap transition-colors duration-300 ease-out max-lg:min-w-[8ch] max-lg:text-right lg:col-start-2",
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
      "col-start-1 row-start-1 text-base leading-tight text-muted transition-colors duration-300 ease-out lg:col-start-2 lg:row-start-2 lg:mt-1.5 lg:min-h-[2.6em] lg:max-w-48 lg:text-base",
      isChanged && "text-accent",
      className,
    )}
  >
    {children}
  </span>
);
