import { type HouseholdAnswers } from "@/features/tax-engine/answers";
import { type TaxParameters } from "@/features/tax-engine/parameters";
import { roundToEuro } from "@/features/tax-engine/rounding";

// Rental income (code M chap-83). Micro-foncier: receipts (4BE) less 30 % (RMF). Régime réel, results of form 2044:
// 4BA less 4BB, then 4BC (its excess is set off against the global income: DRCF), then past losses 4BD (RFCG).

export type RentalIncome = {
  net: number;
  /** Excess of 4BC, deducted from the global income. */
  deductibleLoss: number;
  /** 4BB and 4BD not used yet, before the oldest ones expire. */
  lossCarriedForward: number;
  /** Foreign rents with a credit equal to the French tax: net of the allowance, base of the credit (REGCIAUTO, 8SGAUTO). */
  foreignCreditBase: number;
  /** The same, net of past losses too: left out of the withholding rate (R4BK, R4BL). */
  netForeignWithCredit: number;
  /** Exempt rents (4EB) net of the allowance, kept to work out the effective rate (RMFTEF). */
  exemptMicro: number;
};

type NetOfPastLosses = {
  /** Before and after past losses. */
  beforeLosses: number;
  net: number;
  pastLossesUsed: number;
};

function deductPastLosses(beforeLosses: number, pastLosses: number): NetOfPastLosses {
  const pastLossesUsed = Math.min(pastLosses, beforeLosses);
  return { beforeLosses, net: beforeLosses - pastLossesUsed, pastLossesUsed };
}

/** Foreign share of the net rents: each regime bears its part of the past losses it used. */
function netForeignRents(
  answers: HouseholdAnswers,
  micro: NetOfPastLosses,
  actual: NetOfPastLosses,
  netForeignMicro: number,
) {
  const { "4BE": receipts, "4BK": foreignReceipts, "4BA": income, "4BL": foreignIncome } = answers;
  const fromMicro =
    micro.beforeLosses > micro.pastLossesUsed
      ? Math.max(
          0,
          roundToEuro(netForeignMicro - (micro.pastLossesUsed * foreignReceipts) / receipts),
        )
      : 0;
  const fromActual =
    actual.net > 0
      ? roundToEuro(foreignIncome - (foreignIncome * actual.pastLossesUsed) / income)
      : 0;
  return fromMicro + fromActual;
}

export function computeRentalIncome(
  answers: HouseholdAnswers,
  { rental: rules }: TaxParameters,
): RentalIncome {
  const netOfAllowance = (receipts: number) =>
    receipts - roundToEuro(receipts * rules.microAllowance);
  const { "4BE": microReceipts, "4EB": exemptReceipts, "4BD": pastLosses } = answers;

  const micro = deductPastLosses(netOfAllowance(microReceipts), pastLosses); // D4BD4BE

  const after4BB = Math.max(0, answers["4BA"] - answers["4BB"]);
  const after4BC = Math.max(0, after4BB - answers["4BC"]);
  const actual = deductPastLosses(after4BC, pastLosses);

  const netForeignMicro = netOfAllowance(answers["4BK"]);
  return {
    net: micro.net + actual.net,
    deductibleLoss: Math.max(0, answers["4BC"] - after4BB),
    lossCarriedForward:
      Math.max(0, answers["4BB"] - answers["4BA"]) +
      pastLosses -
      (microReceipts > 0 ? micro : actual).pastLossesUsed,
    foreignCreditBase: netForeignMicro + answers["4BL"],
    netForeignWithCredit: netForeignRents(answers, micro, actual, netForeignMicro),
    exemptMicro:
      exemptReceipts > 0 ? netOfAllowance(microReceipts + exemptReceipts) - micro.beforeLosses : 0,
  };
}
