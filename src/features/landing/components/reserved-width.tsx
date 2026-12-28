import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/** Keeps the room of the widest content, laid invisible in the same cell: the text around never moves. */
export function ReservedWidth({
  widest,
  className,
  children,
}: {
  widest: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-grid items-baseline justify-items-end *:col-start-1 *:row-start-1",
        className,
      )}
    >
      <span className="invisible" aria-hidden>
        {widest}
      </span>
      {children}
    </span>
  );
}
