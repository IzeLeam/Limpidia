import type { ReactNode } from "react";

import { RevealBlock } from "@/features/landing/components/reveal";
import type { Headcount } from "@/features/landing/queries";

import { CountUp } from "./count-up";
import { LiveCalculation } from "./live-calculation";

// Under the header (80 px) and the launch offer. The figures below stand at the bottom edge, under the line where blocks
// appear (88 % of the screen): they rise at the first scroll. With reduced motion, the hero fills the whole screen.
const FIRST_SCREEN =
  "min-h-[calc(var(--screen)-5rem-var(--launch-banner-height,0px)-3rem)] pb-10 [--screen:100svh] motion-safe:pb-5 motion-safe:[--screen:91svh]";

export function HeroSection({
  headcounts,
  isSignUpOpen,
}: {
  headcounts: Headcount[];
  isSignUpOpen: boolean;
}) {
  return (
    <section className="page-container pt-12 pb-12" aria-labelledby="headline">
      <div className={FIRST_SCREEN}>
        <div className="grid items-end gap-x-16 gap-y-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(18rem,1fr)]">
          <h1
            id="headline"
            className="heading text-5xl leading-none font-normal tracking-tight italic md:text-6xl lg:text-7xl xl:text-8xl"
          >
            Chaque euro s’explique.
          </h1>
          <p className="max-w-sm pb-2.5 text-lg leading-normal text-muted lg:justify-self-end lg:text-xl">
            Limpidia estime votre impôt sur le revenu et vous montre d’où vient chaque euro.
          </p>
        </div>
        <LiveCalculation isSignUpOpen={isSignUpOpen} />
      </div>
      <ul className="flex flex-wrap justify-center gap-x-8 gap-y-4 lg:gap-x-24">
        {headcounts.map(({ count, label }, index) => (
          <KeyFigure key={label} order={index} label={label}>
            <CountUp value={count} />+
          </KeyFigure>
        ))}
        <KeyFigure order={headcounts.length} label="pour calculer votre impôt">
          0 €
        </KeyFigure>
      </ul>
    </section>
  );
}

function KeyFigure({
  order,
  label,
  children,
}: {
  order: number;
  label: string;
  children: ReactNode;
}) {
  return (
    <li>
      <RevealBlock order={order} className="grid justify-items-center gap-1.5 text-muted">
        <span className="numeral text-3xl leading-none font-medium tracking-tight text-foreground lg:text-4xl">
          {children}
        </span>
        {label}
      </RevealBlock>
    </li>
  );
}
