import { AnimatedAmount } from "@/components/ui/animated-amount";
import { netTaxLabel } from "@/features/guide/tax-labels";
import { type TaxResult } from "@/features/tax-engine/compute-tax";

import styles from "./tax-bar.module.css";

/** Small screens, where the statement waits for the summary: the tax stays in sight at the bottom. */
export function TaxBar({ result }: { result: TaxResult }) {
  return (
    <div className={styles.bar} aria-hidden>
      <span>{netTaxLabel(result)}</span>
      <strong className="numeral text-[26px] leading-none font-medium">
        <AnimatedAmount value={Math.abs(result.netTax)} />
      </strong>
    </div>
  );
}
