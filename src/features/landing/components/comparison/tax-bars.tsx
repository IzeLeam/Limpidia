import type { ReactNode } from "react";

import { AnimatedAmount } from "@/components/ui/animated-amount";
import { RevealBlock } from "@/features/landing/components/reveal";
import { describeDifference, differenceColor } from "@/features/landing/tax-difference";
import { cn } from "@/lib/cn";
import { formatEuros } from "@/lib/format";

/** The tax of the file and the tax with the ideas, one under the other. `highestTax` fills the whole width. */
export function TaxBars({
  currentTax,
  newTax,
  highestTax,
  isAnnounced,
}: {
  currentTax: number;
  newTax: number;
  highestTax: number;
  isAnnounced: boolean;
}) {
  const difference = newTax - currentTax;
  const isSaving = difference < 0;
  const lowerTax = Math.min(currentTax, newTax);
  const higherTax = Math.max(currentTax, newTax);
  return (
    <RevealBlock className="grid gap-6">
      <div>
        <BarTitle label="Votre dossier aujourd’hui">{formatEuros(currentTax)}</BarTitle>
        <Track>
          <Bar share={currentTax / highestTax} className="bg-foreground" />
        </Track>
      </div>
      {/* The difference sticks out behind the solid bar: a saving in green, a cost in red */}
      <div data-demo="new-tax">
        <BarTitle label="Avec ces changements">
          <AnimatedAmount value={newTax} />
        </BarTitle>
        <Track>
          <Bar share={lowerTax / highestTax} className="bg-foreground" />
          <Bar
            share={higherTax / highestTax}
            className={cn("-z-1", isSaving ? "bg-favorable opacity-45" : "bg-danger")}
          />
        </Track>
      </div>
      <p
        className="heading text-[clamp(1.5rem,2.2vw,2rem)]"
        aria-live={isAnnounced ? "polite" : "off"}
      >
        {difference === 0 ? (
          "Aucun écart"
        ) : (
          <span className={differenceColor(difference)}>{describeDifference(difference)}</span>
        )}
      </p>
    </RevealBlock>
  );
}

const BarTitle = ({ label, children }: { label: string; children: ReactNode }) => (
  <p className="mb-2 flex items-baseline justify-between gap-4">
    <span>{label}</span>
    <span className="numeral text-[clamp(1.75rem,2.8vw,2.5rem)] leading-none font-medium">
      {children}
    </span>
  </p>
);

const Track = ({ children }: { children: ReactNode }) => (
  <div className="relative isolate h-13 overflow-clip bg-foreground/6" aria-hidden>
    {children}
  </div>
);

/** `share`: the part of the track it covers, from 0 to 1. */
const Bar = ({ share, className }: { share: number; className: string }) => (
  <i
    className={cn(
      "absolute inset-0 origin-left [transition:scale_700ms_var(--ease-out-expo),background-color_300ms]",
      className,
    )}
    style={{ scale: `${share} 1` }}
  />
);
