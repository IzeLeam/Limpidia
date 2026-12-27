import { sum } from "@/features/tax-engine/allocation";
import { roundToEuro } from "@/features/tax-engine/rounding";

import { type Pensions } from "./pensions";
import { type RentalIncome } from "./rental-income";
import { type Wages } from "./wages";

/**
 * Foreign income with a credit equal to the French tax (1AF…, 1AL…, 4BK, 4BL), net of its part of the allowances (REGCIAUTO).
 * shortcut: assumes that box 8TK holds the same total, as the notice requires; without it the code M grants nothing.
 * shortcut: ignores actual expenses above the wages being set off against these pensions (PRNDEF1AL).
 */
export function foreignCreditBase(wages: Wages, pensions: Pensions, rental: RentalIncome) {
  const netWages = sum(wages.members.map((member) => member.netIncomes.foreignWagesWithCredit));
  const netPensions = sum(
    pensions.members.map((member) => member.netIncomes.foreignPensionsWithCredit),
  );
  const wagesAndPensions = netWages >= 0 ? Math.max(0, netWages + netPensions) : 0;
  return wagesAndPensions + rental.foreignCreditBase;
}

/** Share of the gross tax that falls on this income: the credit cancels it (CRCFA, CRDIE). */
export const foreignIncomeCredit = (grossTax: number, creditBase: number, taxableIncome: number) =>
  taxableIncome > 0 ? roundToEuro((grossTax * creditBase) / taxableIncome) : 0;
