import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/** Code of a box on the official form (1AJ, 7UF…), to find it there when copying the declaration. */
export function BoxCode({ code, className }: { code: string; className?: string }) {
  return (
    <span
      className={cn(
        "mr-2 inline-block min-w-8 text-xs font-bold tracking-wide text-accent",
        className,
      )}
    >
      {code}
    </span>
  );
}

export const FIELD_LABEL = "mb-1.5 block text-sm text-muted";

/** Says what the boxes below have in common. */
export function GroupLabel({ children }: { children: ReactNode }) {
  return <span className={FIELD_LABEL}>{children}</span>;
}

/** A small heading between two groups of boxes. */
export function GroupHeading({ children }: { children: ReactNode }) {
  return <span className={cn(FIELD_LABEL, "mt-2 font-semibold text-foreground")}>{children}</span>;
}
