import { ProseSection } from "@/features/legal/components/prose";

import { BalanceStep } from "./steps/balance-step";
import { CreditsStep } from "./steps/credits-step";
import { DeductionsStep } from "./steps/deductions-step";
import { IncomeStep } from "./steps/income-step";
import { ReductionsStep } from "./steps/reductions-step";
import { ScaleStep } from "./steps/scale-step";
import { SharesStep } from "./steps/shares-step";

/** The calculation in the order the engine follows. */
export function CalculationSteps() {
  return (
    <ProseSection id="etapes" title="Les étapes du calcul">
      <IncomeStep />
      <DeductionsStep />
      <SharesStep />
      <ScaleStep />
      <ReductionsStep />
      <CreditsStep />
      <BalanceStep />
    </ProseSection>
  );
}
