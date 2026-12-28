import { type TaxParameters } from "@/features/tax-engine/parameters";
import { formatEuros } from "@/lib/format";

import { foreignIncomeWithCredit } from "./foreign-income";
import { type FormState } from "./form-state";

const RETIREMENT_BOXES = [
  { payments: ["6RS", "6NS"], cap: "6PS" },
  { payments: ["6RT", "6NT"], cap: "6PT" },
  { payments: ["6RU", "6NU"], cap: "6PU" },
] as const;

function singleParentText({ answers, checkboxes, total }: FormState) {
  // Box T only helps someone who lives alone, is not widowed and has a dependant (tax administration's own program)
  const isUseless = answers.familyStatus === "V" || total("0CF", "0CH", "0CR", "0DJ") < 1;
  return checkboxes["0BT"] && isUseless
    ? "Sans effet : il faut au moins une personne à charge, hors veuvage."
    : "";
}

function retirementPlanText({ amounts, checkboxes, disabledBoxes }: FormState) {
  const isCapMissing = RETIREMENT_BOXES.some(
    ({ payments: [olderPlans, currentPlans], cap }) =>
      !disabledBoxes.has(cap) &&
      amounts[olderPlans] + amounts[currentPlans] > 0 &&
      !(amounts[cap] > 0),
  );
  // 6QW: newcomers have no cap yet, the engine gives them one
  return isCapMissing && !checkboxes["6QW"]
    ? "Sans plafond saisi, les cotisations ne sont pas déduites : reportez celui de votre dernier avis d'impôt."
    : "";
}

function foreignIncomeText({ answers, disabledBoxes, total }: FormState) {
  const expected = foreignIncomeWithCredit(answers, disabledBoxes);
  const declared = total("8TK");
  if (expected === 0 || declared === expected) return "";
  return declared > 0
    ? `Vos revenus étrangers avec crédit d'impôt font ${formatEuros(expected)} : si le total diffère ici, l'administration peut refuser le crédit.`
    : `Laissez vide : nous reporterons ${formatEuros(expected)}, le total de vos revenus étrangers avec crédit d'impôt.`;
}

const socialLeviesText = ({ total }: FormState) =>
  total("2BH", "2CG", "2DF", "2DG") > 0
    ? ""
    : "Aucune de ces cases n'est remplie : nous supposons que votre banque a déjà tout prélevé.";

/** Labels of the boxes whose meaning changes every year. */
const yearlyLabels = ({ donations75, incomeYear }: TaxParameters) => ({
  label7UQ:
    "chambord" in donations75
      ? "Dons pour la restauration du château de Chambord"
      : `Dons aux organismes d'aide aux personnes versés du 14.10 au 31.12.${incomeYear}`,
  label7WN: `Sommes versées en ${incomeYear}`,
  label7WP: `Report des sommes décidées en ${incomeYear - 1}`,
});

/** Labels and help that depend on the answers or on the tax year. Empty when there is nothing to say. */
export const formTexts = (form: FormState) => ({
  "0BT": singleParentText(form),
  "8TK": foreignIncomeText(form),
  retirementPlan: retirementPlanText(form),
  socialLevies: socialLeviesText(form),
  schooling: form.taxParameters.reductions.schooling.middleSchool
    ? ""
    : "Réduction supprimée par la loi de finances pour 2027, dès les revenus 2026.",
  taxYear: form.taxParameters.provisional
    ? "Paramètres de la loi de finances adoptée le 18 décembre 2026, à confirmer après sa promulgation."
    : "",
  ...yearlyLabels(form.taxParameters),
});
