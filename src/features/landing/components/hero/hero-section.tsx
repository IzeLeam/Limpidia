import type { ReactNode } from "react";

import { RevealBlock } from "@/features/landing/components/reveal";
import type { Headcount } from "@/features/landing/queries";

import { CountUp } from "./count-up";
import { LiveCalculation } from "./live-calculation";

// Under the header (84 px) and the launch offer. The figures below stand at the bottom edge, under the line where blocks
// appear (88 % of the screen): they rise at the first scroll. With reduced motion, the hero fills the whole screen.
const FIRST_SCREEN =
  "min-h-[calc(var(--screen)-84px-var(--launch-banner-height,0px)-clamp(2rem,5vh,4rem))] pb-10 [--screen:100svh] motion-safe:pb-5 motion-safe:[--screen:91svh]";

export function HeroSection({
  headcounts,
  isSignUpOpen,
}: {
  headcounts: Headcount[];
  isSignUpOpen: boolean;
}) {
  return (
    <section
      className="page-container pt-[clamp(2rem,5vh,4rem)] pb-[clamp(2.5rem,6vh,4rem)]"
      aria-labelledby="headline"
    >
      <div className={FIRST_SCREEN}>
        <div className="grid items-end gap-x-16 gap-y-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(18rem,1fr)]">
          <h1
            id="headline"
            className="heading text-[clamp(3rem,7vw,6rem)] leading-[0.98] font-[420] tracking-[-0.025em] italic"
          >
            Chaque euro s’explique.
          </h1>
          <p className="max-w-[34ch] pb-[0.6rem] text-[clamp(1.0625rem,1.3vw,1.25rem)] leading-normal text-muted lg:justify-self-end">
            Limpidia estime votre impôt sur le revenu et vous montre d’où vient chaque euro.
          </p>
        </div>
        <LiveCalculation isSignUpOpen={isSignUpOpen} />
      </div>
      <ul className="flex flex-wrap justify-center gap-x-[clamp(2rem,10vw,9rem)] gap-y-4">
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
      <RevealBlock order={order} className="grid justify-items-center gap-[0.35rem] text-muted">
        <span className="numeral text-[clamp(2rem,3vw,2.625rem)] leading-none font-medium tracking-[-0.02em] text-foreground">
          {children}
        </span>
        {label}
      </RevealBlock>
    </li>
  );
}
