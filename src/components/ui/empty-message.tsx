import type { ReactNode } from "react";

/** In place of a result or a list, when there is nothing to show yet. */
export function EmptyMessage({ children }: { children: ReactNode }) {
  return (
    <p className="border-t-4 border-double border-foreground py-7 font-serif text-[19px] text-muted">
      {children}
    </p>
  );
}
