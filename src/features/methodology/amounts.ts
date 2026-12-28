import { formatEuros } from "@/lib/format";

import { formatRate } from "./format-rate";
import { CURRENT_RULES, PREVIOUS_RULES } from "./tax-years";

type TaxYear = typeof CURRENT_RULES | typeof PREVIOUS_RULES;

type Amount = {
  label: string;
  previous: string;
  current: string;
  /** Where the current amount comes from. */
  source: string;
  /** Worked out by us, because the law gives no figure. */
  isDeduced?: boolean;
};

const FINANCE_ACT = "Loi 2027, art. 2";
const INDEXED = "Indexé comme la première tranche";

const pair = (first: number, second: number) => `${formatEuros(first)} / ${formatEuros(second)}`;

/** The same amount for both years, read by the same function. */
const compare = (read: (year: TaxYear) => string) => ({
  previous: read(PREVIOUS_RULES),
  current: read(CURRENT_RULES),
});

// The first bracket starts at zero: nothing to show
const bracketAmounts = CURRENT_RULES.brackets.slice(1).map(([start, , rate], index): Amount => {
  const [previousStart] = PREVIOUS_RULES.brackets[index + 1];
  return {
    label: `Début de la tranche à ${formatRate(rate)}`,
    previous: formatEuros(previousStart),
    current: formatEuros(start),
    source: FINANCE_ACT,
  };
});

const { yearEndCap } = PREVIOUS_RULES.donations75;
const { middleSchool, highSchool, higherEducation } = PREVIOUS_RULES.reductions.schooling;

/** The amounts applied by the engine, previous rules against current rules. */
export const AMOUNTS: Amount[] = [
  ...bracketAmounts,
  {
    label: "Avantage maximal par demi-part",
    ...compare((year) => formatEuros(year.halfShareCap)),
    source: FINANCE_ACT,
  },
  {
    label: "Avantage maximal du parent isolé, premier enfant",
    ...compare((year) => formatEuros(year.singleParentCap)),
    source: FINANCE_ACT,
  },
  {
    label: "Décote, personne seule / couple",
    ...compare(({ lowIncomeDiscount: { single, couple } }) => pair(single, couple)),
    source: FINANCE_ACT,
  },
  {
    label: "Abattement de 10 % sur les salaires, minimum / maximum",
    ...compare(({ allowance }) => pair(allowance.min, allowance.max)),
    source: INDEXED,
    isDeduced: true,
  },
  {
    label: "Abattement de 10 % sur les pensions, minimum / maximum",
    ...compare(({ pensions }) => pair(pensions.min, pensions.cap)),
    source: INDEXED,
    isDeduced: true,
  },
  {
    label: "Dont maximum pour les pensions de retraite",
    previous: "Aucun",
    current: formatEuros(CURRENT_RULES.pensions.retirementPensionCap),
    source: "Loi 2027, art. 7, selon notre lecture",
    isDeduced: true,
  },
  {
    label: "Abattement des plus de 65 ans ou invalides",
    ...compare((year) => formatEuros(year.seniorAllowance.amount)),
    source: INDEXED,
    isDeduced: true,
  },
  {
    label: "Déduction maximale par enfant majeur aidé ou marié",
    ...compare((year) => formatEuros(year.marriedChildAllowance)),
    source: FINANCE_ACT,
  },
  {
    label: "Nouveau plafond d’épargne retraite, minimum / maximum",
    ...compare(({ retirementSavings: { min, max } }) => pair(min, max)),
    source: "10 % du plafond de la Sécurité sociale 2026",
  },
  {
    label: "Dons à 75 %, montant maximal",
    previous: `${formatEuros(PREVIOUS_RULES.donations75.cap)}, puis ${formatEuros(yearEndCap)} en fin d’année`,
    current: formatEuros(CURRENT_RULES.donations75.cap),
    source: "Loi de finances pour 2026, art. 28",
  },
  {
    label: "Enfant au collège / au lycée / dans le supérieur",
    previous: [middleSchool, highSchool, higherEducation].map(formatEuros).join(" / "),
    current: "Supprimé",
    source: "Loi 2027, art. 3",
  },
];
