import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";

/** Two sides of a square, turned. The caller gives its size (`after:size-*`) and its place. */
const CHEVRON =
  "after:flex-none after:-translate-y-[3px] after:rotate-45 after:self-center after:border-r-[1.6px] after:border-b-[1.6px] after:border-copper after:transition-[rotate] after:duration-200 after:ease-[cubic-bezier(0.16,1,0.3,1)]";
/** Set from the `<details>`, since a summary cannot tell its own section from the ones around it. */
const OPEN_CHEVRON =
  "open:[&>summary]:after:translate-y-0.5 open:[&>summary]:after:rotate-[225deg]";

/** A `<details>` with the chevron of the site. */
export function Disclosure({
  summary,
  summaryClassName,
  className,
  children,
  ...props
}: ComponentProps<"details"> & {
  summary: ReactNode;
  summaryClassName: string;
}) {
  return (
    <details className={cn(OPEN_CHEVRON, className)} {...props}>
      <summary
        className={cn(
          "flex cursor-pointer list-none rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sage [&::-webkit-details-marker]:hidden",
          CHEVRON,
          summaryClassName,
        )}
      >
        {summary}
      </summary>
      {children}
    </details>
  );
}
