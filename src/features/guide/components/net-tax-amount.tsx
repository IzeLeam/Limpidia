import { AnimatedAmount } from "@/components/ui/animated-amount";
import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { cn } from "@/lib/cn";

/** The final figure, on a double rule. Give it a font size. */
export function NetTaxAmount({
  result,
  from,
  className,
}: {
  result: TaxResult;
  from?: number;
  className?: string;
}) {
  return (
    <div
      // The line height comes last: a font size after it would cancel it
      className={cn(
        "inline-block border-b-4 border-double border-current pb-1.5 numeral font-medium tracking-[-0.02em]",
        className,
        "leading-none",
      )}
    >
      <AnimatedAmount value={Math.abs(result.netTax)} from={from} />
    </div>
  );
}
