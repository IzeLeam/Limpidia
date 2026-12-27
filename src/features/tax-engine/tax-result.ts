import { type TaxParameters } from "./parameters";
import { type Credits } from "./steps/credits";
import { type GlobalIncome } from "./steps/global-income";
import { type Household } from "./steps/household";
import { type HouseholdShares } from "./steps/household-shares";
import { type InvestmentIncome } from "./steps/investment-income";
import { type NetTax, type Payments } from "./steps/net-tax";
import { type Annuities, type LumpSumPensions, type Pensions } from "./steps/pensions";
import { type ProgressiveTax } from "./steps/progressive-tax";
import { averageRate, marginalRate, splitByBracket } from "./steps/rates";
import { type Reductions } from "./steps/reductions";
import { type RentalIncome } from "./steps/rental-income";
import { type SocialLevies } from "./steps/social-levies";
import { type TaxableIncome } from "./steps/taxable-income";
import { type Wages } from "./steps/wages";

export type IncomeSteps = {
  wages: Wages;
  pensions: Pensions;
  lumpSumPensions: LumpSumPensions;
  annuities: Annuities;
  investments: InvestmentIncome;
  rental: RentalIncome;
  /** Total of the net incomes of all categories (revenu brut global). */
  grossIncome: number;
};

export type TaxableSteps = {
  nextRetirementCaps: number[];
  globalIncome: GlobalIncome;
  taxable: TaxableIncome;
  exemptIncomeForRate: number;
};

export type IncomeTaxSteps = {
  progressive: ProgressiveTax;
  overseasReduction: number;
  lowIncomeDiscount: number;
  taxAfterDiscount: number;
  /** Foreign income with a credit equal to the French tax. */
  foreignCreditBase: number;
  reductions: Reductions;
  credits: Credits;
  taxBreaksClawback: number;
};

export type ContributionSteps = {
  referenceIncome: number;
  cehr: number;
  cdhr: number;
  highIncomeCredit: number;
};

/** What each step of the computation found. */
export type TaxSteps = IncomeSteps &
  TaxableSteps &
  IncomeTaxSteps &
  ContributionSteps & {
    household: Household;
    shares: HouseholdShares;
    exceptionalIncome: number;
    netTax: NetTax;
    payments: Payments;
    socialLevies: SocialLevies;
    withholdingRate: number;
  };

function describeIncomes(steps: TaxSteps) {
  const { wages, pensions, investments, rental, globalIncome, taxable } = steps;
  return {
    members: wages.members.map((member, index) => ({
      grossWages: member.gross,
      deduction: member.deduction,
      actualExpenses: member.deductsActualExpenses,
      grossPensions: pensions.members[index].gross + pensions.members[index].retirementPlan,
      pensionAllowance: pensions.members[index].allowance,
    })),
    netWages: wages.net,
    pensionAllowance: pensions.allowance,
    netPensions: pensions.net,
    annuities: steps.annuities.total,

    grossInvestmentIncome: investments.gross,
    grossInvestmentIncomeAtScale: investments.grossAtScale,
    lifeInsuranceAllowanceAtScale: investments.lifeInsuranceAllowanceAtScale,
    dividendAllowance: investments.dividendAllowance,
    lifeInsuranceAllowance: investments.lifeInsuranceAllowance,
    investmentExpenses: investments.expenses,
    investmentLossUsed: investments.lossUsed,
    investmentLossCarriedForward: investments.lossCarriedForward,
    investmentIncomeAtScale: investments.atScale,
    capitalGainsAtScale: investments.capitalGainsAtScale,
    investmentOptionRelevant: investments.optionRelevant,

    netRentalIncome: rental.net,
    deductibleRentalLoss: rental.deductibleLoss,
    rentalLossCarriedForward: rental.lossCarriedForward,

    grossIncome: steps.grossIncome,
    deductibleCsg: globalIncome.deductibleCsg,
    alimonyPaid: globalIncome.alimonyPaid,
    otherDeductions: globalIncome.otherDeductions,
    retirementSavings: globalIncome.retirementSavings,
    deductedCharges: globalIncome.deductedCharges,
    nextRetirementCaps: steps.nextRetirementCaps,
    netGlobalIncome: globalIncome.net,
    seniorAllowance: taxable.seniorAllowance,
    marriedChildrenAllowance: taxable.marriedChildrenAllowance,
    taxableIncome: taxable.amount,
    exemptIncomeForRate: steps.exemptIncomeForRate,
    referenceIncome: steps.referenceIncome,
  };
}

function describeIncomeTax(steps: TaxSteps) {
  const { shares, progressive, reductions, credits, netTax } = steps;
  return {
    baseShares: shares.baseShares,
    shares: shares.shares,
    cap: shares.cap + shares.complement,
    incomePerShare: progressive.incomePerShare,
    scaleTax: progressive.scaleTax,
    uncappedReferenceTax: progressive.uncappedReferenceTax,
    capEffect: progressive.capEffect,
    exceptionalIncomeTax: progressive.exceptionalIncomeTax,
    effectiveRateEffect: progressive.effectiveRateEffect,
    grossTax: progressive.grossTax,
    overseasReduction: steps.overseasReduction,
    lowIncomeDiscount: steps.lowIncomeDiscount,
    taxAfterDiscount: steps.taxAfterDiscount,

    reductions: reductions.total,
    computedReductions: reductions.computed,
    reductionBreakdown: reductions.breakdown,
    taxAfterReductions: reductions.taxAfterReductions,
    foreignIncomeCredit: reductions.foreignIncomeCredit,
    donationsCarriedForward: reductions.donationsCarriedForward,

    flatTaxBase: steps.investments.flatTaxBase,
    flatTax: steps.investments.flatTax,
    lumpSumPensionTax: steps.lumpSumPensions.tax,
    taxBreaksClawback: steps.taxBreaksClawback,
    /** Contribution exceptionnelle sur les hauts revenus. */
    cehr: steps.cehr,
    /** Contribution différentielle sur les hauts revenus. */
    cdhr: steps.cdhr,
    taxBeforeCredits: netTax.beforeCredits,

    foreignSecuritiesCredit: netTax.foreignSecuritiesCredit,
    highIncomeCredit: steps.highIncomeCredit,
    unionDuesCredit: credits.unionDues,
    homeHelpCredit: credits.homeHelp,
    childcareCredit: credits.childcare,
    riskPreventionCredit: credits.riskPrevention,
    lifeInsuranceCredit: credits.lifeInsurance,
    credits: credits.total,
    uncollectedTax: netTax.uncollected,
    netTax: netTax.amount,
  };
}

function describePayments({ payments, socialLevies }: TaxSteps) {
  return {
    withheldTax: payments.withheld,
    instalmentsPaid: payments.instalments,
    refundsReceived: payments.refunds,
    balance: payments.balance,

    investmentLevyBase: socialLevies.investmentBase,
    unwithheldInvestmentIncome: socialLevies.unwithheldInvestmentIncome,
    /** CSG and CRDS (contribution sociale généralisée, contribution au remboursement de la dette sociale). */
    rentalCsgCrds: socialLevies.rentalCsgCrds,
    investmentCsgCrdsDue: socialLevies.investmentCsgCrds,
    solidarityLevy: socialLevies.solidarityLevy,
    foreignLevyCredit: socialLevies.foreignCredit,
    totalLevies: socialLevies.total,
    socialLevies: socialLevies.due,
    leviesAlreadyPaid: socialLevies.alreadyPaid,
    leviesBalance: socialLevies.balance,
    nextYearDeductibleCsg: socialLevies.nextYearDeductibleCsg,
  };
}

function describeRates(steps: TaxSteps, { brackets }: TaxParameters) {
  const { progressive, taxable, shares, investments, netTax } = steps;
  // When the family quotient is capped, one more euro is taxed on the base shares (code M: WTXMARJ)
  const marginalIncomePerShare = progressive.isCapped
    ? taxable.amount / shares.baseShares
    : progressive.incomePerShare;
  return {
    withholdingRate: steps.withholdingRate,
    marginalRate: marginalRate(marginalIncomePerShare, brackets),
    averageRate: averageRate(
      netTax.amount,
      taxable.amount + investments.flatTaxBase + steps.exceptionalIncome,
    ),
    taxBands: splitByBracket(progressive.incomePerShare, brackets),
  };
}

/** The figures shown to the visitor. The interface reads these names. */
export const toTaxResult = (steps: TaxSteps, parameters: TaxParameters) => ({
  couple: steps.household.couple,
  ...describeIncomes(steps),
  ...describeIncomeTax(steps),
  ...describePayments(steps),
  ...describeRates(steps, parameters),
});
