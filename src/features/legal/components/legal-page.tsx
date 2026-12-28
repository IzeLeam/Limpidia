import type { ReactNode } from "react";

/** A page of text in one narrow column, written with the components of prose.tsx. */
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="page-container flex-1 pt-10 pb-24">
      <article className="mx-auto max-w-[50rem] text-lg/[1.6]">
        <h1 className="heading text-[clamp(2.25rem,3.4vw,3rem)]">{title}</h1>
        {children}
      </article>
    </main>
  );
}
