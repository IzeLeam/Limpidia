import { AnimatedAmount } from "@/components/ui/animated-amount";
import { netTaxLabel } from "@/features/guide/tax-labels";
import { type TaxResult } from "@/features/tax-engine/compute-tax";

/**
 * One column, where the statement waits for the summary: the tax stays in sight at the bottom. The bar reaches the
 * edges of the page container and covers its bottom padding.
 */
export function TaxBar({ result }: { result: TaxResult }) {
  return (
    <div
      className="sticky bottom-0 z-5 -mx-(--page-margin) -mb-24 flex items-baseline justify-between gap-3 bg-primary px-(--page-margin) pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] text-[15px] text-on-primary [--page-margin:clamp(1.25rem,4vw,4.5rem)] min-[921px]:hidden"
      aria-hidden
    >
      <span>{netTaxLabel(result)}</span>
      <strong className="numeral text-[26px] leading-none font-medium">
        <AnimatedAmount value={Math.abs(result.netTax)} />
      </strong>
    </div>
  );
}
