import type { ReactNode } from "react";

import { Disclosure } from "@/components/ui/disclosure";
import { cn } from "@/lib/cn";

/**
 * Large screens: the fields (data-half-width) go two by two, everything else takes the whole row. A browser without
 * ::details-content keeps one column.
 */
const TWO_COLUMNS =
  "min-[1100px]:details-content:grid min-[1100px]:details-content:grid-cols-2 min-[1100px]:details-content:gap-x-8 min-[1100px]:[&>:not([data-half-width])]:col-span-full";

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
      className={cn(TWO_COLUMNS, "min-w-0 border-b border-line pt-[22px] pb-2.5")}
      summaryClassName="mb-4 items-baseline gap-3 font-serif text-[21px]/[1.2] font-[450] after:ml-auto after:size-[9px] hover:text-accent"
      summary={
        <>
          <span className="min-w-3.5 text-[17px] text-accent italic">{number}</span>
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
      summaryClassName="mb-2.5 items-center gap-2 py-1.5 text-[14px] font-semibold after:ml-1.5 after:size-[7px] hover:text-accent"
      summary={title}
    >
      {children}
    </Disclosure>
  );
}
