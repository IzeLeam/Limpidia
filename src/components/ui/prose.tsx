// The building blocks of a long text: legal notices, terms of sale, methodology. Margins depend on what comes before.
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/** A titled part of the page. `id` makes it reachable by a link. */
export function ProseSection({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-6">
      <Heading>{title}</Heading>
      {children}
    </section>
  );
}

export function Heading({ children }: { children: ReactNode }) {
  return <h2 className="mt-10 font-serif text-2xl/[1.2] font-normal">{children}</h2>;
}

export function Subheading({ children }: { children: ReactNode }) {
  return <h3 className="mt-8 font-semibold">{children}</h3>;
}

export function Paragraph({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <p className={cn("mt-3 text-pretty [h3+&]:mt-1 [summary+&]:mt-0", className)}>{children}</p>
  );
}

export function List({ children }: { children: ReactNode }) {
  return <ul className="mt-3 list-disc pl-5 [h3+&]:mt-1 [summary+&]:mt-0">{children}</ul>;
}

export function ListItem({ children }: { children: ReactNode }) {
  return <li className="mt-1.5 pl-1 text-pretty marker:text-copper">{children}</li>;
}
