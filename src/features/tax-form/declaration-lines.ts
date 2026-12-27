import { parseAmount, type Answers } from "./answers";
import { BIRTH_YEAR_BOXES, CHECKBOXES, NUMERIC_BOXES } from "./boxes";
import { foreignIncomeWithCredit } from "./foreign-income";

export type DeclarationLine = { code: string; value: string; heading: string };

const OFFICIAL_CODE = /^\d[A-Z0-9]{2}$/;
const DECLARED_BOXES = [...NUMERIC_BOXES, ...BIRTH_YEAR_BOXES, ...CHECKBOXES].filter((code) =>
  OFFICIAL_CODE.test(code),
);
const EXCEPTIONAL_INCOME_BOX = "0XX";
const CHECKED = "cochée";

/** Headings of the online return, in its order. */
const HEADINGS: { heading: string; includes: (code: string) => boolean }[] = [
  {
    heading: "État civil et personnes à charge",
    includes: (code) => code.startsWith("0") && code !== EXCEPTIONAL_INCOME_BOX,
  },
  {
    heading: "Traitements, salaires, pensions et rentes",
    includes: (code) => code.startsWith("1"),
  },
  {
    heading: "Revenus des valeurs et capitaux mobiliers",
    includes: (code) => code.startsWith("2"),
  },
  { heading: "Plus-values", includes: (code) => code.startsWith("3") },
  { heading: "Revenus fonciers", includes: (code) => code.startsWith("4") },
  { heading: "Revenus exceptionnels", includes: (code) => code === EXCEPTIONAL_INCOME_BOX },
  { heading: "Charges déductibles", includes: (code) => code.startsWith("6") },
  { heading: "Réductions et crédits d'impôt", includes: (code) => code.startsWith("7") },
  { heading: "Divers", includes: (code) => code.startsWith("8") },
];

/** Whole euros, as the official site wants them. Empty when there is nothing to declare. */
const declaredValue = (answers: Answers, code: string) =>
  answers[code] === true ? CHECKED : String(Math.round(parseAmount(answers[code])) || "");

function withForeignIncome(answers: Answers, disabledBoxes: Set<string>): Answers {
  if (parseAmount(answers["8TK"]) > 0) return answers;
  return { ...answers, "8TK": String(foreignIncomeWithCredit(answers, disabledBoxes)) };
}

/** Boxes to copy on impots.gouv.fr, heading by heading: those that are filled and make sense. */
export function declarationLines(answers: Answers, disabledBoxes: Set<string>): DeclarationLine[] {
  const declared = withForeignIncome(answers, disabledBoxes);
  const codes = DECLARED_BOXES.filter((code) => !disabledBoxes.has(code));
  return HEADINGS.flatMap(({ heading, includes }) =>
    codes
      .filter(includes)
      .map((code) => ({ code, value: declaredValue(declared, code), heading }))
      .filter(({ value }) => value),
  );
}

function officialField({ code, value }: DeclarationLine): [name: string, value: string][] {
  // The site calls the retirement cap shown as 6PS "APS", and refuses it without BPS, CPS and DPS (earlier years)
  if (/^6P[STU]$/.test(code)) {
    const declarant = code.slice(1);
    return [
      [`A${declarant}`, value],
      [`B${declarant}`, "0"],
      [`C${declarant}`, "0"],
      [`D${declarant}`, "0"],
    ];
  }
  return [[code, value === CHECKED ? "1" : value]];
}

/** The tax file as the official simulator expects it. Its simplified and full forms use the same names. */
export const officialFields = (
  answers: Answers,
  disabledBoxes: Set<string>,
): [name: string, value: string][] => [
  ["pre_situation_famille", String(answers.familyStatus)],
  ["pre_situation_residence", String(answers.residence)],
  ...declarationLines(answers, disabledBoxes).flatMap(officialField),
];
