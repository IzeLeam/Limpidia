import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { type Answers } from "@/features/tax-form/answers";
import { formatEuros } from "@/lib/format";

/** What the calculation leaves for later years, or an option that would cost less. */
export function statementNotes(result: TaxResult, answers: Answers): string[] {
  const unusedReductions = result.computedReductions - result.reductions;
  const notes = [
    unusedReductions > 0 &&
      `Réductions d'impôt non utilisées : ${formatEuros(unusedReductions)} (elles ne sont pas remboursables).`,
    result.donationsCarriedForward > 0 &&
      `Dons reportables sur les cinq années suivantes : ${formatEuros(result.donationsCarriedForward)}.`,
    result.investmentLossCarriedForward > 0 &&
      `Déficit de capitaux mobiliers reportable : ${formatEuros(result.investmentLossCarriedForward)}.`,
    result.nextYearDeductibleCsg > 0 &&
      `CSG déductible de vos revenus de l'an prochain (case 6DE) : ${formatEuros(result.nextYearDeductibleCsg)}.`,
    result.rentalLossCarriedForward > 0 &&
      `Déficit foncier reportable sur les années suivantes : ${formatEuros(result.rentalLossCarriedForward)}.`,
    result.members.some((member) => member.grossWages > 0) && retirementCapNote(result),
    result.investmentOptionRelevant && investmentOptionNote(result, answers["2OP"] === true),
  ];
  return notes.filter((note) => typeof note === "string");
}

function retirementCapNote({ incomeYear, nextRetirementCaps, couple }: TaxResult) {
  const [ownCap, spouseCap] = nextRetirementCaps;
  const opening = `Épargne retraite : vos revenus de ${incomeYear} ouvrent un nouveau plafond de déduction de ${formatEuros(ownCap)}`;
  return couple
    ? `${opening} pour vous et de ${formatEuros(spouseCap)} pour votre conjoint.`
    : `${opening}.`;
}

/** Investment income can be taxed at a flat rate or on the scale: says what the other choice would give. */
function investmentOptionNote(result: TaxResult, isOnScale: boolean) {
  const otherTax = result.taxWithOtherOption ?? result.netTax;
  const savings = otherTax - result.netTax;
  const otherScheme = isOnScale ? "au prélèvement forfaitaire" : "avec l'option pour le barème";
  const currentScheme = isOnScale ? "l'option pour le barème" : "le prélèvement forfaitaire";
  const opening = `Capitaux mobiliers : ${otherScheme}, l'impôt serait de ${formatEuros(otherTax)}.`;
  if (Math.round(savings) === 0) return `${opening} Les deux régimes sont équivalents.`;
  if (savings > 0)
    return `${opening} Avec ${currentScheme}, vous économisez ${formatEuros(savings)}.`;
  return `${opening} L'autre régime ferait économiser ${formatEuros(-savings)}.`;
}
