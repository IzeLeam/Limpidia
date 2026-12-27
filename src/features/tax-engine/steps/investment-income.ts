import { offsetInOrder, sum } from "@/features/tax-engine/allocation";
import { type HouseholdAnswers } from "@/features/tax-engine/answers";
import { type TaxParameters } from "@/features/tax-engine/parameters";
import { roundToEuro } from "@/features/tax-engine/rounding";

import { type Household } from "./household";

// Investment income and capital gains (code M chap-82). By default, a flat tax (PFU) of 12.8 %, or 7.5 % for some
// life insurance gains. With box 2OP, everything goes to the progressive scale, for the whole household.

export type InvestmentIncome = {
  /** Total declared, before any allowance. */
  gross: number;
  /** Life insurance allowance (contracts over 8 years) really used, and the part used on 2DH. */
  lifeInsuranceAllowance: number;
  lifeInsuranceAllowanceOn2DH: number;
  /** Taxed at the scale: net amount, then how the statement gets there from the gross one. */
  atScale: number;
  grossAtScale: number;
  lifeInsuranceAllowanceAtScale: number;
  dividendAllowance: number;
  expenses: number;
  lossUsed: number;
  lossCarriedForward: number;
  capitalGainsAtScale: number;
  /** Taxed at the flat rate. */
  flatTaxBase: number;
  flatTax: number;
  /** False when box 2OP would not change anything. */
  optionRelevant: boolean;
};

/** Investment income by the way it is taxed without box 2OP, net of the life insurance allowance. */
type IncomeByRate = { alwaysAtScale: number; atFlatRate: number; atLifeInsuranceRate: number };

type ScaleIncome = {
  taxable: number;
  dividendAllowance: number;
  expenses: number;
  lossUsed: number;
  lossCarriedForward: number;
};

/** The allowance goes to 2CH, 2DH, 2VV then 2WW (ABT2CH, ABT2DH, ABT2VV, RNABT2WW). */
function deductLifeInsuranceAllowance(answers: HouseholdAnswers, allowance: number) {
  const { "2CH": box2CH, "2DH": box2DH, "2VV": box2VV, "2WW": box2WW } = answers;
  const { used, remaining } = offsetInOrder(allowance, {
    "2CH": box2CH,
    "2DH": box2DH,
    "2VV": box2VV,
    "2WW": box2WW,
  });
  return {
    used: allowance - remaining,
    net2CH: box2CH - used["2CH"],
    net2DH: box2DH - used["2DH"],
    net2VV: box2VV - used["2VV"],
    net2WW: box2WW - used["2WW"],
  };
}

const grossInvestmentIncome = (answers: HouseholdAnswers) =>
  answers["2DC"] +
  answers["2FU"] +
  answers["2TS"] +
  answers["2GO"] +
  answers["2TR"] +
  answers["2TT"] +
  answers["2TQ"] +
  answers["2TZ"] +
  answers["2CH"] +
  answers["2VV"] +
  answers["2WW"] +
  answers["2YY"] +
  answers["2ZZ"] +
  answers["2VN"] +
  answers["2VO"] +
  answers["2VP"];

/** Past losses, oldest first. What is left of the oldest one (2AA) is over six years old and lost. */
function offsetPastLosses(answers: HouseholdAnswers, available: number) {
  const { "2AA": oldest, "2AL": n5, "2AM": n4, "2AN": n3, "2AQ": n2, "2AR": n1 } = answers;
  const losses = { oldest, n5, n4, n3, n2, n1 };
  const { used, remaining } = offsetInOrder(available, losses);
  return {
    used: sum(Object.values(used)),
    remaining,
    stillUsable: [n5 - used.n5, n4 - used.n4, n3 - used.n3, n2 - used.n2, n1 - used.n1],
  };
}

/** Box 2OP: 40 % allowance on dividends, then expenses (2CA), then past losses (RCMFR, REPRCM). */
function scaleIncomeWithOption(
  answers: HouseholdAnswers,
  income: IncomeByRate,
  dividendAllowanceRate: number,
): ScaleIncome {
  const dividendAllowance =
    roundToEuro(answers["2DC"] * dividendAllowanceRate) +
    roundToEuro(answers["2FU"] * dividendAllowanceRate);
  const net =
    income.alwaysAtScale + income.atFlatRate + income.atLifeInsuranceRate - dividendAllowance;
  const expenses = Math.min(answers["2CA"], net);
  const losses = offsetPastLosses(answers, net - expenses);
  return {
    taxable: losses.remaining,
    dividendAllowance,
    expenses,
    lossUsed: losses.used,
    // Expenses above the income become a loss for the next years (DEFRCMN)
    lossCarriedForward: sum([answers["2CA"] - expenses, ...losses.stillUsable]),
  };
}

/** Without box 2OP, neither expenses nor past losses are deducted: the losses wait for another year. */
const scaleIncomeWithoutOption = (
  answers: HouseholdAnswers,
  income: IncomeByRate,
): ScaleIncome => ({
  taxable: income.alwaysAtScale,
  dividendAllowance: 0,
  expenses: 0,
  lossUsed: 0,
  lossCarriedForward: sum(offsetPastLosses(answers, 0).stillUsable),
});

/** A single rounding for all the flat rates (ITP). */
function flatTaxOn(
  income: IncomeByRate,
  capitalGains: number,
  rules: TaxParameters["investmentIncome"],
) {
  const atFlatRate = roundToEuro(income.atFlatRate); // RCMIMPTN
  const { atLifeInsuranceRate } = income; // RCMIMPTR
  return {
    base: atFlatRate + atLifeInsuranceRate + capitalGains,
    tax: roundToEuro(
      (atFlatRate + capitalGains) * rules.flatTax +
        atLifeInsuranceRate * rules.lifeInsuranceFlatTax,
    ),
  };
}

export function computeInvestmentIncome(
  answers: HouseholdAnswers,
  household: Household,
  { investmentIncome: rules }: TaxParameters,
): InvestmentIncome {
  const optionChosen = answers["2OP"];
  const capitalGains = answers["3VG"]; // net of losses
  const lifeInsurance = deductLifeInsuranceAllowance(
    answers,
    rules.lifeInsuranceAllowance * household.adults,
  );
  const allowanceOn2DH = answers["2DH"] - lifeInsurance.net2DH;

  const income: IncomeByRate = {
    // Life insurance payments made before 27 September 2017, without the prélèvement libératoire (RCMBAR)
    alwaysAtScale: lifeInsurance.net2CH + answers["2YY"] + answers["2VN"],
    atFlatRate:
      answers["2DC"] +
      answers["2FU"] +
      answers["2TS"] +
      answers["2TR"] +
      answers["2TT"] +
      roundToEuro(answers["2GO"] * rules.privilegedRegimeFactor) +
      lifeInsurance.net2WW +
      answers["2ZZ"] +
      answers["2VP"] +
      answers["2TQ"] +
      answers["2TZ"],
    atLifeInsuranceRate: lifeInsurance.net2VV + answers["2VO"],
  };

  const scale = optionChosen
    ? scaleIncomeWithOption(answers, income, rules.dividendAllowance)
    : scaleIncomeWithoutOption(answers, income);
  const flat = optionChosen ? { base: 0, tax: 0 } : flatTaxOn(income, capitalGains, rules);

  const atScale = roundToEuro(scale.taxable);
  const allowanceAtScale = optionChosen
    ? lifeInsurance.used - allowanceOn2DH
    : answers["2CH"] - lifeInsurance.net2CH;

  return {
    gross: grossInvestmentIncome(answers),
    lifeInsuranceAllowance: lifeInsurance.used,
    lifeInsuranceAllowanceOn2DH: allowanceOn2DH,
    atScale,
    grossAtScale:
      atScale + allowanceAtScale + scale.dividendAllowance + scale.expenses + scale.lossUsed,
    lifeInsuranceAllowanceAtScale: allowanceAtScale,
    dividendAllowance: scale.dividendAllowance,
    expenses: scale.expenses,
    lossUsed: scale.lossUsed,
    lossCarriedForward: scale.lossCarriedForward,
    capitalGainsAtScale: optionChosen ? capitalGains : 0, // BTPM3VG
    flatTaxBase: flat.base,
    flatTax: flat.tax,
    optionRelevant: income.atFlatRate + income.atLifeInsuranceRate + capitalGains > 0,
  };
}
