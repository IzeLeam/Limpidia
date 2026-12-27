import { deductProRata, sum } from "@/features/tax-engine/allocation";
import { type MemberAnswers } from "@/features/tax-engine/answers";
import { type TaxParameters } from "@/features/tax-engine/parameters";
import { roundDown, roundToEuro } from "@/features/tax-engine/rounding";

// Wages of each member, after the 10 % allowance or their actual expenses (code M: chap-81, chap-87).

type WageIncomes = {
  wages: number;
  foreignWagesWithCredit: number;
  foreignWages: number;
  unemployment: number;
  householdEmployers: number;
  authorRights: number;
  overtime: number;
  valueSharingBonus: number;
};

export type MemberWages = {
  gross: number;
  deduction: number;
  /** Actual expenses are only kept above the 10 % allowance. */
  deductsActualExpenses: boolean;
  /** Taxable incomes, before and after the deduction. */
  incomes: WageIncomes;
  netIncomes: WageIncomes;
  /** Exempt overtime, bonus and tips, net of their part of the allowance: they count in the reference income. */
  exemptIncome: number;
  /** Net professional income, exempt part included: it opens the next retirement savings cap (PERPSALN). */
  netActivityIncome: number;
  /** Flat allowance of childminders and journalists: already left out of the wages, but withheld at source. */
  childminders: number;
};

export type Wages = { members: MemberWages[]; net: number };

function standardAllowance(gross: number, { rate, min, max }: TaxParameters["allowance"]) {
  if (gross <= 0) return 0;
  return Math.max(Math.min(gross, min), Math.min(max, roundToEuro(gross * rate)));
}

type ExemptPart = {
  grossWithExempt: number;
  exemptAmounts: number[];
  actualExpenses: number;
  allowance: TaxParameters["allowance"];
};

/** Exempt amounts kept in the reference income, each net of its part of the allowance (XHSUP, XPRIM, XPOUR). */
function netExemptIncome({
  grossWithExempt,
  exemptAmounts,
  actualExpenses,
  allowance,
}: ExemptPart) {
  const deduction = standardAllowance(grossWithExempt, allowance);
  if (deduction < actualExpenses) return sum(exemptAmounts);
  const net = grossWithExempt - deduction;
  if (net <= 0) return 0;
  return sum(
    exemptAmounts.map((amount) =>
      roundToEuro(roundDown(net * 100 * (amount / grossWithExempt)) / 100),
    ),
  );
}

export function computeMemberWages(
  member: MemberAnswers,
  { allowance, wages: limits }: TaxParameters,
): MemberWages {
  // Only the part above the exempt amount is taxable (COD1GHRET, COD1ADRET)
  const exemptOvertime = Math.min(limits.exemptOvertime, member.overtime);
  const exemptBonus = Math.min(
    limits.exemptValueSharingBonus * (member.increasedBonusCap ? 2 : 1),
    member.valueSharingBonus,
  );
  // Order of the code M (TSBNV, ABTS1AJ…): it decides which income gets the rounding remainder of the allowance
  const incomes: WageIncomes = {
    wages: member.wages,
    foreignWagesWithCredit: member.foreignWagesWithCredit,
    foreignWages: member.foreignWages,
    unemployment: member.unemployment,
    householdEmployers: member.householdEmployers,
    authorRights: member.authorRights,
    overtime: member.overtime - exemptOvertime,
    valueSharingBonus: member.valueSharingBonus - exemptBonus,
  };
  const gross = sum(Object.values(incomes));
  // 10 % allowance, or actual expenses when they are higher (10MINS, FRD, REP10)
  const tenPercent = standardAllowance(gross, allowance);
  const { actualExpenses } = member;
  const deduction = Math.max(tenPercent, actualExpenses);
  const grossWithExempt = gross + exemptOvertime + exemptBonus + member.tips;

  return {
    gross,
    deduction,
    deductsActualExpenses: actualExpenses > tenPercent,
    incomes,
    netIncomes: deductProRata(deduction, incomes),
    exemptIncome: netExemptIncome({
      grossWithExempt,
      exemptAmounts: [exemptOvertime, exemptBonus, member.tips],
      actualExpenses,
      allowance,
    }),
    netActivityIncome: grossWithExempt - deduction,
    childminders: member.childminders,
  };
}

export function computeWages(members: MemberAnswers[], parameters: TaxParameters): Wages {
  const wages = members.map((member) => computeMemberWages(member, parameters));
  // Expenses above the wages are a loss, set off against the other incomes
  return { members: wages, net: sum(wages.map(({ gross, deduction }) => gross - deduction)) };
}
