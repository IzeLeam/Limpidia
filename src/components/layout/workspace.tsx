import type { ReactNode } from "react";

/** Compact text and aligned figures, for the pages where a member types and reads amounts. */
export function Workspace({ children }: { children: ReactNode }) {
  return <div className="text-[15px]/[1.45] tabular-nums">{children}</div>;
}

/** The work on the left, its result in a narrower column. One above the other on small screens. */
export function WorkspaceColumns({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-[1fr] items-start gap-10 min-[921px]:grid-cols-[minmax(0,1fr)_clamp(320px,27vw,420px)] min-[921px]:gap-[clamp(44px,4.5vw,80px)]">
      {children}
    </div>
  );
}

const RESULT_ANCHOR = "releve";

/** Second column: stays in view while the form scrolls. */
export function ResultPanel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section id={RESULT_ANCHOR} aria-label={label} className="min-[921px]:sticky min-[921px]:top-6">
      {children}
    </section>
  );
}

/** Small screens: the panel is under the form, so its main figure sticks to the bottom while typing. */
export function ResultBar({ label, figure }: { label: string; figure: string }) {
  return (
    <a
      href={`#${RESULT_ANCHOR}`}
      className="sticky bottom-0 z-5 -mx-[clamp(1.25rem,4vw,4.5rem)] mt-8 flex items-baseline gap-3 bg-primary px-[clamp(1.25rem,4vw,4.5rem)] pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] text-[14px] text-on-primary focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-sage min-[921px]:hidden"
    >
      <span>{label}</span>
      <strong className="numeral text-[24px] leading-none font-medium">{figure}</strong>
      <span className="ml-auto font-semibold underline underline-offset-[3px]">Relevé</span>
    </a>
  );
}
