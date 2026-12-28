import type { ReactNode } from "react";

import { BottomBarLink } from "./bottom-bar";

/** Aligned figures, for the pages where a member types and reads amounts. */
export function Workspace({ children }: { children: ReactNode }) {
  return <div className="tabular-nums">{children}</div>;
}

/** The work on the left, its result in a narrower column. One above the other on small screens. */
export function WorkspaceColumns({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-16">
      {children}
    </div>
  );
}

const RESULT_ANCHOR = "statement";

/** Second column: stays in view while the form scrolls, and scrolls by itself when it is taller than the screen. */
export function ResultPanel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section
      id={RESULT_ANCHOR}
      aria-label={label}
      className="lg:sticky lg:top-6 lg:-mx-1 lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto lg:px-1"
    >
      {children}
    </section>
  );
}

/** Small screens: the panel is under the form, and its main figure stays in sight. */
export const ResultBar = (figures: { label: string; figure: string }) => (
  <BottomBarLink href={`#${RESULT_ANCHOR}`} linkText="Relevé" className="mt-8" {...figures} />
);
