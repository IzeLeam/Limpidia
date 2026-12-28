import { AnimatedAmount } from "@/components/ui/animated-amount";
import { toCalculationSteps, type CalculationStep } from "@/features/landing/calculation-steps";
import { ReservedWidth } from "@/features/landing/components/reserved-width";
import type { VariantId } from "@/features/landing/demo-household";
import { describeDifference, differenceColor } from "@/features/landing/tax-difference";
import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { cn } from "@/lib/cn";
import { formatEuros } from "@/lib/format";

import { Operator, STEP_GRID, StepAmount, StepLabel } from "./equation-parts";
import { TaxBands } from "./tax-bands";

const WIDEST_TOTAL = formatEuros(888888);

/** The calculation from the wages to the tax. With a variant, `base` is the result without it: what changes is highlighted. */
export function Equation({
  result,
  base,
  variant,
  isAnnounced,
}: {
  result: TaxResult;
  base: TaxResult | null;
  variant: VariantId | null;
  isAnnounced: boolean;
}) {
  const { steps, total } = toCalculationSteps(result);
  const baseSteps = base && toCalculationSteps(base).steps;
  const difference = base ? Math.round(result.netTax) - Math.round(base.netTax) : 0;
  return (
    <div className="relative lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
      {/* Equal columns: an amount that grows does not push its neighbours */}
      <ol
        className="lg:grid lg:grid-cols-5 lg:items-start lg:gap-x-[clamp(1rem,2vw,2.5rem)] lg:gap-y-8 lg:pr-[clamp(1.5rem,3.5vw,3.5rem)]"
        aria-label={`Calcul de l’impôt sur le revenu ${result.taxYear}, revenus ${result.incomeYear}`}
      >
        {steps.map((step, index) => (
          <Step
            key={step.id}
            step={step}
            isChanged={baseSteps !== null && baseSteps[index].amount !== step.amount}
            incomePerShare={result.incomePerShare}
          />
        ))}
      </ol>
      <p
        data-demo="result"
        className={cn(
          STEP_GRID,
          "pt-4 text-[2.25rem] lg:content-center lg:self-stretch lg:border-l lg:border-rule lg:pt-0 lg:pl-[clamp(1.5rem,3.5vw,3.5rem)] lg:text-[clamp(2.25rem,3.9vw,3.75rem)]",
        )}
        aria-live={isAnnounced ? "polite" : "off"}
      >
        <Operator className="text-[1em] leading-none lg:text-[1em]">=</Operator>
        <ReservedWidth
          widest={WIDEST_TOTAL}
          className="col-start-3 row-start-1 numeral leading-none font-[520] lg:col-start-2"
        >
          <span className="border-b-4 border-double pb-[0.08em] tracking-[-0.01em] whitespace-nowrap">
            <AnimatedAmount value={total.amount} />
          </span>
        </ReservedWidth>
        <StepLabel className="justify-self-start font-semibold text-foreground lg:min-h-0 lg:justify-self-end lg:text-right">
          {total.label}
        </StepLabel>
        {/* A new element for each new value: its entrance plays again */}
        <span
          key={`${variant}${difference}`}
          className={cn(
            "col-span-full row-start-2 mt-2 min-h-[1.3em] animate-fade-in justify-self-end text-right text-[0.9375rem] leading-[1.3] font-semibold whitespace-nowrap lg:row-start-3",
            difference !== 0 && differenceColor(difference),
          )}
        >
          {variant &&
            (difference === 0 ? "Sans effet sur l’impôt" : describeDifference(difference))}
        </span>
      </p>
    </div>
  );
}

function Step({
  step: { id, operator, amount, label },
  isChanged,
  incomePerShare,
}: {
  step: CalculationStep;
  isChanged: boolean;
  incomePerShare: number;
}) {
  return (
    <li className={cn(STEP_GRID, "border-line py-[0.7rem] max-lg:border-b lg:py-0")}>
      {operator && <Operator>{operator}</Operator>}
      <StepAmount isChanged={isChanged}>
        <AnimatedAmount value={amount} />
      </StepAmount>
      {id === "scale" ? (
        <StepLabel isChanged={isChanged} className="lg:max-w-none">
          <span className="sr-only">{label}</span>
          <TaxBands incomePerShare={incomePerShare} />
        </StepLabel>
      ) : (
        <StepLabel isChanged={isChanged}>{label}</StepLabel>
      )}
    </li>
  );
}
