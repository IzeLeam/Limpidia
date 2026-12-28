"use client";
import { useMemo, useRef, useState } from "react";

import { Watermark } from "@/components/ui/watermark";
import {
  calculateTax,
  INITIAL_HOUSEHOLD,
  type Household,
  type VariantId,
} from "@/features/landing/demo-household";
import { GetStartedLink } from "@/features/navigation/components/get-started-link";

import { Equation } from "./equation";
import { HouseholdSentence } from "./household-sentence";
import { useLiveCalculationScene } from "./use-live-calculation-scene";
import { VariantPicker } from "./variant-picker";

/** The calculator of the home page: a sentence to fill in, the calculation it gives, and variants to compare. */
export function LiveCalculation({ isSignUpOpen }: { isSignUpOpen: boolean }) {
  const zone = useRef<HTMLDivElement>(null);
  const [household, setHousehold] = useState<Household>(INITIAL_HOUSEHOLD);
  const [variant, setVariant] = useState<VariantId | null>(null);
  const base = useMemo(() => calculateTax(household), [household]);
  const withVariant = useMemo(
    () => (variant ? calculateTax(household, variant) : null),
    [household, variant],
  );
  const result = withVariant ?? base;
  const isDemoPlaying = useLiveCalculationScene(zone, household, setHousehold, setVariant);

  return (
    <div ref={zone} className="relative mt-[clamp(2.25rem,6vh,3.75rem)]">
      <HouseholdSentence household={household} onChange={setHousehold} />

      <div className="relative mt-[clamp(2rem,5vh,3.25rem)] py-[clamp(1.75rem,4vh,2.75rem)]">
        <Watermark className="absolute top-1/2 left-[calc(50%-140vw)] h-[170px] w-[280vw] max-w-none -translate-y-1/2 opacity-[calc(var(--watermark-opacity)*0.35)] lg:left-[calc(50%-50vw)] lg:h-[clamp(220px,34vh,320px)] lg:w-screen lg:opacity-[calc(var(--watermark-opacity)*0.6)]" />
        {result && (
          <Equation
            result={result}
            base={withVariant && base}
            variant={variant}
            isAnnounced={!isDemoPlaying}
          />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-6 border-t border-rule pt-7">
        <VariantPicker selected={variant} onChange={setVariant} />
        <div className="ml-auto flex max-lg:w-full max-lg:flex-col">
          <GetStartedLink isOpen={isSignUpOpen} variant="primary" className="h-12 px-7 text-base">
            Créer mon dossier gratuit
          </GetStartedLink>
        </div>
      </div>
    </div>
  );
}
