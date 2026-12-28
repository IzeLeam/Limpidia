import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

const OFFICIAL_CODE = /^\d[A-Z][A-Z0-9]$/;

/** False for our own boxes (`otherIncome`…), which the official form does not have. */
export const isOfficialCode = (code: string) => OFFICIAL_CODE.test(code);

/** Code of a box on the official form (1AJ, 7UF…), to find it there when copying the declaration. */
export function BoxCode({ code, className }: { code: string; className?: string }) {
  return (
    <span
      className={cn(
        "mr-2 inline-block min-w-[2.7em] text-[12px] font-bold tracking-[0.02em] text-accent",
        className,
      )}
    >
      {code}
    </span>
  );
}

export const FIELD_LABEL = "mb-1.5 block text-[14px] text-muted";

/** Says what the boxes below have in common. */
export function GroupLabel({ children }: { children: ReactNode }) {
  return <span className={FIELD_LABEL}>{children}</span>;
}

/** A small heading between two groups of boxes. */
export function GroupHeading({ children }: { children: ReactNode }) {
  return <span className={cn(FIELD_LABEL, "mt-2 font-semibold text-foreground")}>{children}</span>;
}
