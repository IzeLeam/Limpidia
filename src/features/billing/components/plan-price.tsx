import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

// Always after the font size: cn() drops a line height that comes before one
const AMOUNT = "numeral leading-none font-medium tracking-[-0.02em]";

/** A price in large figures. `was` is the price it replaces, struck through. */
export function PlanPrice({
  amount,
  was,
  children,
}: {
  amount: string;
  was?: string;
  children: ReactNode;
}) {
  return (
    <p className="mt-5 text-muted">
      {was && (
        <>
          <span className="sr-only">Au lieu de </span>
          <s
            className={cn(
              "mr-2.5 text-[clamp(2.25rem,3.3vw,2.875rem)] text-foreground/50 decoration-2",
              AMOUNT,
            )}
          >
            {was}
          </s>{" "}
        </>
      )}
      <span className={cn("mr-1 text-[clamp(2.75rem,4vw,3.5rem)] text-foreground", AMOUNT)}>
        {amount}
      </span>{" "}
      {children}
    </p>
  );
}
