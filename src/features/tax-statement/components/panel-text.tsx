import type { ReactNode } from "react";

export const PANEL_NOTE = "mt-3 max-w-[70ch] text-[13.5px] text-muted";

/** Heading of a block in the result panel. */
export function PanelHeading({ children }: { children: ReactNode }) {
  return <h2 className="mt-[34px] mb-2 font-serif text-[20px] font-[450] italic">{children}</h2>;
}

/** A remark under a block of the result panel. */
export function PanelNote({ children }: { children: ReactNode }) {
  return <p className={PANEL_NOTE}>{children}</p>;
}
