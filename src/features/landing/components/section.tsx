import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { RevealHeading, RevealText } from "./reveal";

type SectionHeaderProps = {
  id: string;
  title: string;
  emphasis: string;
  /** One or two sentences, beside the title. */
  lead: string;
  onInk?: boolean;
};

export function SectionHeader({ id, title, emphasis, lead, onInk }: SectionHeaderProps) {
  return (
    <div className="mb-8 grid items-end gap-x-16 gap-y-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(18rem,1fr)]">
      <RevealHeading id={id} title={title} emphasis={emphasis} onInk={onInk} />
      <RevealText
        className={cn(
          "max-w-sm text-lg text-balance lg:justify-self-end lg:pb-1.5",
          onInk ? "text-sage" : "text-muted",
        )}
      >
        {lead}
      </RevealText>
    </div>
  );
}

/** A section on paper: its title and its sentence, then a full-width scene. */
export function Section({
  className,
  children,
  ...header
}: SectionHeaderProps & { className?: string; children: ReactNode }) {
  return (
    <section className={cn("page-container py-16", className)} aria-labelledby={header.id}>
      <SectionHeader {...header} />
      {children}
    </section>
  );
}

/** A full-width section on the ink background, the same in both themes. */
export function InkSection({
  labelledBy,
  className,
  children,
}: {
  labelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn("relative overflow-clip py-16 ink-panel", className)}
      aria-labelledby={labelledBy}
    >
      {children}
    </section>
  );
}
