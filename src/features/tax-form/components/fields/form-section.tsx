import type { ReactNode } from "react";

import { Disclosure } from "@/components/ui/disclosure";
import { cn } from "@/lib/cn";

/**
 * Large screens: the fields (data-half-width) go two by two, everything else takes the whole row. A browser without
 * ::details-content keeps one column.
 */
const TWO_COLUMNS =
  "xl:details-content:grid xl:details-content:grid-cols-2 xl:details-content:gap-x-8 xl:[&>:not([data-half-width])]:col-span-full";

/** A numbered section of the form. */
export function FormSection({
  number,
  title,
  open,
  children,
}: {
  number: number;
  title: string;
  /** On arrival. A section that holds an answer opens by itself. */
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <Disclosure
      open={open}
      className={cn(TWO_COLUMNS, "min-w-0 border-b border-line pt-6 pb-2.5")}
      summaryClassName="mb-4 items-baseline gap-3 font-serif text-xl/[1.2] font-normal after:ml-auto after:size-2.5 hover:text-accent"
      summary={
        <>
          <span className="min-w-3.5 text-lg text-accent italic">{number}</span>
          {title}
        </>
      }
    >
      {children}
    </Disclosure>
  );
}

/** Boxes few members need, folded inside a section. */
export function FormSubsection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Disclosure
      className={cn(TWO_COLUMNS, "mt-1 mb-4")}
      summaryClassName="mb-2.5 items-center gap-2 py-1.5 text-sm font-semibold after:ml-1.5 after:size-2 hover:text-accent"
      summary={title}
    >
      {children}
    </Disclosure>
  );
}
