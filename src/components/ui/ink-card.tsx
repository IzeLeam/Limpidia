import type { ReactNode } from "react";

// Always on ink, in both themes: the card redefines the tokens, and everything inside follows
const CARD =
  "flex flex-col rounded border border-bronze/55 ink-panel px-5 lg:px-8 pt-7 pb-8 text-foreground [--accent:var(--color-bronze)] [--foreground:var(--color-ivory)] [--muted:var(--color-sage)] [--on-primary:var(--color-ink)] [--primary-hover:var(--color-sage)] [--primary:var(--color-ivory)]";

/** The dark card of the paid plan and of what comes with it. */
export function InkCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className={CARD} aria-label={label}>
      {children}
    </section>
  );
}
