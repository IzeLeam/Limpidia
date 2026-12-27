import {
  splitByMember,
  withDefaults,
  type AnswersInput,
  type HouseholdAnswers,
  type MemberAnswers,
} from "./answers";
import { type TaxParameters } from "./parameters";
import { computeCredits, taxBreaksClawback } from "./steps/credits";
import { foreignCreditBase, foreignIncomeCredit } from "./steps/foreign-income";
import { computeGlobalIncome } from "./steps/global-income";
import { computeCdhr, computeCehr } from "./steps/high-income-contributions";
import { describeHousehold, type Household } from "./steps/household";
import { computeShares, type HouseholdShares } from "./steps/household-shares";
import { computeInvestmentIncome } from "./steps/investment-income";
import { computeNetTax, creditOnContributions, settlePayments } from "./steps/net-tax";
import { computePensions, taxableAnnuities, taxLumpSumPensions } from "./steps/pensions";
import { computeProgressiveTax, exceptionalQuarter } from "./steps/progressive-tax";
import { computeReductions } from "./steps/reductions";
import { computeReferenceIncome } from "./steps/reference-income";
import { computeRentalIncome } from "./steps/rental-income";
import { deductibleSavings, nextSavingsCaps } from "./steps/retirement-savings";
import { computeSocialLevies } from "./steps/social-levies";
import { lowIncomeDiscount, overseasReduction } from "./steps/tax-discounts";
import { computeTaxableIncome } from "./steps/taxable-income";
import { computeWages } from "./steps/wages";
import { computeWithholdingRate } from "./steps/withholding-rate";
import {
  toTaxResult,
  type ContributionSteps,
  type IncomeSteps,
  type IncomeTaxSteps,
  type TaxableSteps,
  type TaxSteps,
} from "./tax-result";
import { getTaxParameters } from "./tax-years";

// The order below is the official one (code M 2025, chap-4, chap-51, chap-52): incomes by category, rounded taxable
// income, scale and family quotient cap, low income discount, reductions, flat rates, collection threshold, credits,
// payments already made. docs/regles-de-calcul.md describes each rule.

/** What every stage needs to know about the household. */
type Case = { answers: HouseholdAnswers; household: Household; parameters: TaxParameters };

/** Net income of each category. */
function computeIncomes(
  { answers, household, parameters }: Case,
  members: MemberAnswers[],
): IncomeSteps {
  const wages = computeWages(members, parameters);
  const pensions = computePensions(members, answers.notTaxable2025, parameters);
  const lumpSumPensions = taxLumpSumPensions(members, parameters);
  const annuities = taxableAnnuities(answers, parameters);
  const investments = computeInvestmentIncome(answers, household, parameters);
  const rental = computeRentalIncome(answers, parameters);
  const grossIncome =
    wages.net +
    pensions.net +
    annuities.total +
    answers.otherIncome +
    investments.atScale +
    investments.capitalGainsAtScale +
    rental.net;
  return { wages, pensions, lumpSumPensions, annuities, investments, rental, grossIncome };
}

/** Deductions from the global income, then special allowances. */
function computeTaxable(
  { answers, household, parameters }: Case,
  { wages, investments, rental, grossIncome }: IncomeSteps,
): TaxableSteps {
  const nextRetirementCaps = nextSavingsCaps(answers, wages.members, parameters);
  const savings = deductibleSavings({
    answers,
    household,
    wages: wages.members,
    nextCaps: nextRetirementCaps,
    parameters,
  });
  const globalIncome = computeGlobalIncome({
    answers,
    incomeAfterLosses: grossIncome - rental.deductibleLoss,
    investments,
    savings,
    parameters,
  });
  return {
    nextRetirementCaps,
    globalIncome,
    taxable: computeTaxableIncome(globalIncome.net, answers["0DN"], household, parameters),
    exemptIncomeForRate: answers["8TI"] + answers["4EA"] + rental.exemptMicro,
  };
}

/** Progressive tax, then what lowers it: overseas reduction, low income discount, reductions, credits. */
function computeIncomeTax(
  { answers, household, parameters }: Case,
  shares: HouseholdShares,
  { wages, pensions, rental, investments }: IncomeSteps,
  { taxable, globalIncome, exemptIncomeForRate }: TaxableSteps,
): IncomeTaxSteps {
  const progressive = computeProgressiveTax({
    taxableIncome: taxable.amount,
    exemptIncome: exemptIncomeForRate,
    exceptionalIncome: answers["0XX"],
    shares,
    parameters,
  });
  const overseas = overseasReduction(progressive.grossTax, answers.residence, parameters);
  const taxAfterOverseas = progressive.grossTax - overseas;
  const discount = lowIncomeDiscount(taxAfterOverseas, household, parameters);
  const taxAfterDiscount = taxAfterOverseas - discount;

  const foreignBase = foreignCreditBase(wages, pensions, rental);
  const reductions = computeReductions({
    answers,
    taxAfterDiscount,
    netGlobalIncome: globalIncome.net,
    foreignIncomeCredit: foreignIncomeCredit(progressive.grossTax, foreignBase, taxable.amount),
    parameters,
  });
  const credits = computeCredits({
    answers,
    household,
    wages,
    pensions,
    lifeInsuranceAllowanceOn2DH: investments.lifeInsuranceAllowanceOn2DH,
    parameters,
  });
  const clawback = taxBreaksClawback(reductions.breakdown.rentalScheme, credits, parameters);
  return {
    progressive,
    overseasReduction: overseas,
    lowIncomeDiscount: discount,
    taxAfterDiscount,
    foreignCreditBase: foreignBase,
    reductions,
    credits,
    taxBreaksClawback: clawback,
  };
}

/** Reference income, and the two contributions on high incomes that depend on it. */
function computeContributions(
  { answers, household, parameters }: Case,
  { wages, lumpSumPensions, investments }: IncomeSteps,
  { taxable, globalIncome, exemptIncomeForRate }: TaxableSteps,
  { reductions, credits, taxBreaksClawback, foreignCreditBase }: IncomeTaxSteps,
): ContributionSteps {
  const referenceIncome = computeReferenceIncome({
    answers,
    taxableIncome: taxable.amount,
    exemptIncomeForRate,
    investments,
    lumpSumPensions: lumpSumPensions.netByMember,
    exemptWages: wages.members.map((member) => member.exemptIncome),
    retirementSavings: globalIncome.retirementSavings,
  });
  const exceptional = answers["0XX"];
  const cehrIncome = referenceIncome + exceptional - exceptionalQuarter(exceptional);
  const cehr = computeCehr({ income: cehrIncome, exemptIncomeForRate, household, parameters });
  const cdhrIncome = Math.max(0, referenceIncome - answers["2DM"]);
  const cdhr = computeCdhr({
    income: cdhrIncome,
    comparedTax:
      reductions.taxAfterReductions +
      reductions.breakdown.revenusEtrangers +
      reductions.breakdown.rentalScheme +
      taxBreaksClawback +
      investments.flatTax +
      lumpSumPensions.tax +
      credits.riskPrevention -
      credits.total +
      cehr,
    household,
    parameters,
  });
  const highIncomeCredit = creditOnContributions(
    [
      { amount: cehr, income: cehrIncome },
      { amount: cdhr, income: cdhrIncome },
    ],
    foreignCreditBase,
  );
  return { referenceIncome, cehr, cdhr, highIncomeCredit };
}

function runSteps(answers: HouseholdAnswers, parameters: TaxParameters): TaxSteps {
  const household = describeHousehold(answers, parameters.incomeYear);
  const taxCase = { answers, household, parameters };

  const shares = computeShares(answers, household, parameters);
  const incomes = computeIncomes(taxCase, splitByMember(answers, household.couple));
  const taxable = computeTaxable(taxCase, incomes);
  const incomeTax = computeIncomeTax(taxCase, shares, incomes, taxable);
  const contributions = computeContributions(taxCase, incomes, taxable, incomeTax);

  const netTax = computeNetTax({
    incomeTaxes:
      incomeTax.reductions.taxAfterReductions +
      incomes.investments.flatTax +
      incomes.lumpSumPensions.tax,
    additions: [
      incomeTax.taxBreaksClawback,
      contributions.cehr,
      contributions.cdhr,
      answers["8TF"],
    ],
    foreignSecuritiesTax: answers["2AB"],
    highIncomeCredit: contributions.highIncomeCredit,
    refundableCredits: incomeTax.credits.total,
    parameters,
  });
  const payments = settlePayments(answers, household, netTax.amount);
  const socialLevies = computeSocialLevies({
    answers,
    rental: incomes.rental,
    investments: incomes.investments,
    domesticAnnuities: incomes.annuities.domestic,
    parameters,
  });
  const withholdingRate = computeWithholdingRate({
    taxAfterDiscount: incomeTax.taxAfterDiscount,
    grossIncome: incomes.grossIncome,
    wages: incomes.wages,
    pensions: incomes.pensions,
    annuities: incomes.annuities.total,
    rental: incomes.rental,
    parameters,
  });

  return {
    household,
    shares,
    exceptionalIncome: answers["0XX"],
    ...incomes,
    ...taxable,
    ...incomeTax,
    ...contributions,
    netTax,
    payments,
    socialLevies,
    withholdingRate,
  };
}

/** Computes the income tax of a household, and what it would be with the other way of taxing its investments (box 2OP). */
export function computeTax(answers: AnswersInput, taxYear: string) {
  const parameters = getTaxParameters(taxYear);
  const household = withDefaults(answers);
  const result = toTaxResult(runSteps(household, parameters), parameters);

  const otherOption = { ...household, "2OP": !household["2OP"] };
  const taxWithOtherOption = result.investmentOptionRelevant
    ? runSteps(otherOption, parameters).netTax.amount
    : null;

  return {
    taxYear,
    incomeYear: parameters.incomeYear,
    provisional: parameters.provisional,
    ...result,
    taxWithOtherOption,
  };
}

export type TaxResult = ReturnType<typeof computeTax>;
