import { BottomBar } from "@/components/layout/bottom-bar";
import { AnimatedAmount } from "@/components/ui/animated-amount";
import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { netTaxLabel } from "@/features/tax-statement/tax-labels";

/** One column, where the statement waits for the summary: the tax stays in sight. It covers the padding of the page. */
export const TaxBar = ({ result }: { result: TaxResult }) => (
  <BottomBar
    label={netTaxLabel(result)}
    figure={<AnimatedAmount value={Math.abs(result.netTax)} />}
    className="-mb-24"
  />
);
