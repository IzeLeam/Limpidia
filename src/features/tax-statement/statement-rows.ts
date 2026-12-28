import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { type ReductionAmounts } from "@/features/tax-engine/steps/reductions";
import { getTaxParameters } from "@/features/tax-engine/tax-years";
import { parseAmount, type Answers } from "@/features/tax-form/answers";
import { formatEuros, formatNumber, formatRate } from "@/lib/format";
import { formatDecrease, formatIncrease } from "@/lib/signed-amount";

export type RowKind = "plain" | "detail" | "subtotal" | "total";
export type StatementRow = { label: string; amount: string; kind: RowKind };

const row = (label: string, amount: string, kind: RowKind = "plain"): StatementRow => ({
  label,
  amount,
  kind,
});

/** Rows that only appear when there is an amount to show: as it is, taken off, or added. */
const rowIfAny =
  (format: (amount: number) => string) =>
  (label: string, amount: number, kind?: RowKind): StatementRow[] =>
    amount > 0 ? [row(label, format(amount), kind)] : [];
const shown = rowIfAny(formatEuros);
const removed = rowIfAny(formatDecrease);
const added = rowIfAny(formatIncrease);

const balanceRow = (balance: number) =>
  row(balance >= 0 ? "Reste à payer" : "Remboursement", formatEuros(Math.abs(balance)), "total");

const MEMBER_NAMES = [
  "déclarant 1",
  "déclarant 2",
  "1re personne à charge",
  "2e personne à charge",
];

/** The first declarant always has a line, the others only when they earn wages. */
function wageRows(member: TaxResult["members"][number], index: number): StatementRow[] {
  if (index > 0 && member.grossWages <= 0 && member.deduction <= 0) return [];
  const deductionLabel = member.actualExpenses ? "Frais réels" : "Abattement de 10 %";
  return [
    row(`Salaires, ${MEMBER_NAMES[index]}`, formatEuros(member.grossWages)),
    ...removed(deductionLabel, member.deduction, "detail"),
  ];
}

/** From each income to the taxable income of the household. */
export function incomeRows(result: TaxResult, answers: Answers): StatementRow[] {
  const grossPensions = result.members.reduce((sum, member) => sum + member.grossPensions, 0);
  const investmentLabel = answers["2OP"]
    ? "Capitaux mobiliers au barème"
    : "Produits d'assurance-vie au barème";
  return [
    ...result.members.flatMap(wageRows),
    ...shown("Pensions, retraites", grossPensions),
    ...removed("Abattement de 10 % sur les pensions", result.pensionAllowance, "detail"),
    ...shown("Rentes viagères, fraction imposable", result.annuities),
    ...shown("Autres revenus", parseAmount(answers.otherIncome)),
    ...shown(investmentLabel, result.grossInvestmentIncomeAtScale),
    ...removed("Abattement assurance-vie", result.lifeInsuranceAllowanceAtScale, "detail"),
    ...removed("Abattement de 40 % sur dividendes", result.dividendAllowance, "detail"),
    ...removed("Frais déductibles", result.investmentExpenses, "detail"),
    ...removed("Déficits antérieurs", result.investmentLossUsed, "detail"),
    ...shown("Plus-values de cession au barème", result.capitalGainsAtScale),
    ...shown("Revenus fonciers nets", result.netRentalIncome),
    ...removed("Déficit foncier imputé", result.deductibleRentalLoss),
    ...removed("CSG déductible", result.deductibleCsg),
    ...removed("Pensions alimentaires versées", result.alimonyPaid),
    ...removed("Déductions diverses", result.otherDeductions),
    ...removed("Épargne retraite", result.retirementSavings),
    ...removed("Abattement personnes âgées ou invalides", result.seniorAllowance),
    ...removed("Abattement pour enfants mariés rattachés", result.marriedChildrenAllowance),
    row("Revenu net imposable", formatEuros(result.taxableIncome), "subtotal"),
    ...shown("Revenus exceptionnels imposés au quotient", parseAmount(answers["0XX"])),
    ...shown("Revenus exonérés retenus pour le taux effectif", result.exemptIncomeForRate),
    row("Revenu fiscal de référence", formatEuros(result.referenceIncome)),
  ];
}

const REDUCTION_LABELS: Record<keyof ReductionAmounts, string> = {
  donations75: "Dons aux organismes d'aide aux personnes (75 %)",
  chambord: "Dons pour le château de Chambord (75 %)",
  rentalScheme: "Loc'Avantages",
  compensatoryAllowance: "Prestation compensatoire",
  nursingHome: "Hébergement en établissement pour personnes dépendantes",
  survivorAnnuity: "Contrats de rente-survie et d'épargne handicap",
  schooling: "Enfants scolarisés",
  donations66: "Dons aux œuvres (66 %)",
  foreignIncome: "Crédit égal à l'impôt français sur revenus étrangers",
  others: "Autres réductions",
};

function reductionRows(result: TaxResult): StatementRow[] {
  return [
    ...removed("Réductions d'impôt", result.reductions),
    ...Object.entries(result.reductionBreakdown).flatMap(([key, amount]) =>
      shown(REDUCTION_LABELS[key as keyof ReductionAmounts], amount, "detail"),
    ),
  ];
}

function creditRows(result: TaxResult): StatementRow[] {
  const namedCredits: [string, number][] = [
    ["Cotisations syndicales", result.unionDuesCredit],
    ["Emploi d'un salarié à domicile", result.homeHelpCredit],
    ["Frais de garde des jeunes enfants", result.childcareCredit],
    ["Travaux de prévention des risques technologiques", result.riskPreventionCredit],
    ["Restitution du prélèvement libératoire sur assurance-vie", result.lifeInsuranceCredit],
  ];
  const otherCredits = namedCredits.reduce((rest, [, amount]) => rest - amount, result.credits);
  return [
    ...removed("Crédits d'impôt", result.credits),
    ...namedCredits.flatMap(([label, amount]) => shown(label, amount, "detail")),
    ...shown("Autres crédits", otherCredits, "detail"),
  ];
}

/** From the scale to the net tax. */
export function taxRows(result: TaxResult, answers: Answers): StatementRow[] {
  const { shares } = result;
  const { overseas, lumpSumPensions, taxBreaksCap } = getTaxParameters(result.taxYear);
  const overseasRate = overseas[answers.residence === "G" ? "G" : "I"]?.rate ?? 0;
  return [
    row(
      `Quotient familial (${formatNumber(shares)} part${shares > 1 ? "s" : ""})`,
      formatEuros(result.incomePerShare),
    ),
    row("Impôt résultant du barème", formatEuros(result.scaleTax)),
    ...added(
      `Plafonnement du quotient familial (plafond ${formatEuros(result.cap)})`,
      result.capEffect,
    ),
    ...added("Impôt sur les revenus exceptionnels (quotient 4)", result.exceptionalIncomeTax),
    ...removed("Application du taux effectif", result.effectiveRateEffect),
    row("Impôt brut", formatEuros(result.grossTax), "subtotal"),
    ...removed(`Réduction outre-mer (${formatRate(overseasRate)})`, result.overseasReduction),
    ...removed("Décote", result.lowIncomeDiscount),
    ...reductionRows(result),
    ...added(
      `Plafonnement global des avantages fiscaux (${formatEuros(taxBreaksCap)})`,
      result.taxBreaksClawback,
    ),
    ...added(
      `Prélèvement forfaitaire unique sur ${formatEuros(result.flatTaxBase)} de capitaux mobiliers et plus-values`,
      result.flatTax,
    ),
    ...added(
      `Prélèvement de ${formatRate(lumpSumPensions)} sur pensions en capital`,
      result.lumpSumPensionTax,
    ),
    ...added("Contribution exceptionnelle sur les hauts revenus", result.cehr),
    ...added("Contribution différentielle sur les hauts revenus", result.cdhr),
    ...added("Reprise de réductions ou de crédits d'impôt", parseAmount(answers["8TF"])),
    ...removed("Crédit d'impôt sur valeurs étrangères", result.foreignSecuritiesCredit),
    ...removed("Crédit de contributions sur revenus étrangers", result.highIncomeCredit),
    ...creditRows(result),
    ...removed("Trop faible pour être réclamé", result.uncollectedTax),
    row(
      result.netTax < 0 ? "Restitution (crédits supérieurs à l'impôt)" : "Impôt sur le revenu net",
      formatEuros(Math.abs(result.netTax)),
      "total",
    ),
  ];
}

/** What is already paid, down to what is left to pay. */
export function paymentRows(result: TaxResult, answers: Answers): StatementRow[] {
  const { investmentIncome } = getTaxParameters(result.taxYear);
  return [
    ...removed("Prélèvement à la source déjà payé", result.withheldTax),
    ...removed("Acomptes déjà payés", result.instalmentsPaid),
    ...added("Impôt déjà rendu", result.refundsReceived),
    ...removed(
      `Acompte de ${formatRate(investmentIncome.flatTax)} sur capitaux mobiliers`,
      parseAmount(answers["2CK"]),
    ),
    ...added("Avance de réductions et crédits reçue", parseAmount(answers["8EA"])),
    balanceRow(result.balance),
  ];
}

export function socialLevyRows(result: TaxResult, answers: Answers): StatementRow[] {
  const { socialLevies, collectionThreshold } = getTaxParameters(result.taxYear);
  const uncollected = result.socialLevies === 0 ? result.totalLevies : 0;
  const hasInstalments = result.leviesAlreadyPaid > 0;
  return [
    ...shown("Revenus fonciers nets", result.netRentalIncome),
    ...shown(
      "Plus-values et rentes viagères",
      result.investmentLevyBase - result.unwithheldInvestmentIncome,
    ),
    ...shown("Placements non prélevés par la banque", result.unwithheldInvestmentIncome),
    ...shown("Revenus à soumettre à la CSG et à la CRDS (2DI)", parseAmount(answers["2DI"])),
    ...shown(`CSG et CRDS (${formatRate(socialLevies.csgCrds)})`, result.rentalCsgCrds, "detail"),
    ...shown(
      `CSG et CRDS (${formatRate(socialLevies.investmentCsgCrds)})`,
      result.investmentCsgCrdsDue,
      "detail",
    ),
    row(
      `Prélèvement de solidarité (${formatRate(socialLevies.solidarity)})`,
      formatEuros(result.solidarityLevy),
      "detail",
    ),
    ...removed("Crédit d'impôt sur vos loyers étrangers", result.foreignLevyCredit, "detail"),
    ...removed(
      `Non mis en recouvrement (inférieur à ${formatEuros(collectionThreshold)})`,
      uncollected,
    ),
    row(
      "Prélèvements sociaux",
      formatEuros(result.socialLevies),
      hasInstalments ? "subtotal" : "total",
    ),
    ...removed("Acomptes déjà payés, nets des régularisations", result.leviesAlreadyPaid),
    ...(hasInstalments ? [balanceRow(result.leviesBalance)] : []),
  ];
}
