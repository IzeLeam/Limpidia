import type { ReactNode } from "react";

export const PANEL_NOTE = "mt-3 max-w-prose text-sm text-muted";

/** Heading of a block in the result panel. */
export function PanelHeading({ children }: { children: ReactNode }) {
  return <h2 className="mt-9 mb-2 font-serif text-xl font-normal italic">{children}</h2>;
}

/** A remark under a block of the result panel. */
export function PanelNote({ children }: { children: ReactNode }) {
  return <p className={PANEL_NOTE}>{children}</p>;
}
