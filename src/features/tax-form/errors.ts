import { type TaxParameters } from "@/features/tax-engine/parameters";
import { formatEuros } from "@/lib/format";

import {
  type AnswerCode,
  BIRTH_YEAR_BOXES,
  CHILDCARE_BOXES,
  INTEGER_BOXES,
  NUMERIC_BOXES,
  type NumberCode,
  SHARED_CHILDCARE_BOXES,
  isOneOf,
} from "./boxes";
import { type FormState } from "./form-state";

const EARLIEST_BIRTH_YEAR = 1900;

function amountError(code: string, amount: number, { rental }: TaxParameters) {
  if (!Number.isFinite(amount)) return "Saisissez un nombre.";
  if (amount < 0) return "Le montant doit être positif ou nul.";
  if (isOneOf(INTEGER_BOXES, code) && !Number.isInteger(amount))
    return "Saisissez un nombre entier.";
  if (code === "4BE" && amount > rental.microCap)
    return `Au-delà de ${formatEuros(rental.microCap)} de recettes, le régime réel s'applique.`;
  return null;
}

function birthYearError(year: number, { incomeYear }: TaxParameters) {
  if (year === 0) return null;
  const isValid = Number.isInteger(year) && year >= EARLIEST_BIRTH_YEAR && year <= incomeYear;
  return isValid ? null : `Année sur 4 chiffres, entre ${EARLIEST_BIRTH_YEAR} et ${incomeYear}.`;
}

const countFilled = ({ amounts }: FormState, codes: readonly NumberCode[]) =>
  codes.filter((code) => amounts[code] > 0).length;

/** Boxes that contradict each other. The message goes under the box named by `code`. */
type ConsistencyRule = { code: AnswerCode; when: (form: FormState) => boolean; message: string };

const CONSISTENCY_RULES: ConsistencyRule[] = [
  {
    code: "7GA",
    when: (form) => countFilled(form, CHILDCARE_BOXES) > form.total("0CF"),
    message: "Plus d'enfants gardés que d'enfants à charge (0CF).",
  },
  {
    code: "7GE",
    when: (form) => countFilled(form, SHARED_CHILDCARE_BOXES) > form.total("0CH"),
    message: "Plus d'enfants gardés que d'enfants en résidence alternée (0CH).",
  },
  {
    code: "7EA",
    when: ({ total }) => total("7EA", "7EC", "7EF") > total("0CF", "0DJ"),
    message: "Plus d'enfants scolarisés que d'enfants à charge ou rattachés (0CF, 0DJ).",
  },
  {
    code: "7EB",
    when: ({ total }) => total("7EB", "7ED", "7EG") > total("0CH"),
    message: "Plus d'enfants scolarisés que d'enfants en résidence alternée (0CH).",
  },
  {
    code: "4BE",
    when: ({ total }) => total("4BE") > 0 && total("4BA", "4BB", "4BC") > 0,
    message: "Le micro-foncier ne se cumule pas avec le régime réel (4BA à 4BC).",
  },
  {
    code: "4BK",
    when: ({ total }) => total("4BK") > total("4BE"),
    message: "Ne peut dépasser les recettes brutes (4BE).",
  },
  {
    code: "4BL",
    when: ({ total }) => total("4BL") > total("4BA"),
    message: "Ne peut dépasser les revenus fonciers imposables (4BA).",
  },
  {
    code: "3VH",
    when: ({ total }) => total("3VG") > 0 && total("3VH") > 0,
    message: "Remplissez le gain (3VG) ou la perte (3VH), pas les deux.",
  },
  {
    code: "2TU",
    when: ({ total }) => total("2TT") > 0 && total("2TU", "2TV", "2TW", "2TX") > 0,
    message: "Retirez d'abord ces pertes de vos intérêts (2TT), puis inscrivez ce qu'il en reste.",
  },
  {
    code: "2UU",
    when: ({ total }) => total("2UU") > total("2VV", "2WW"),
    message: "Répartissez tout ce montant entre 2VV et 2WW.",
  },
  {
    code: "0CG",
    when: ({ total }) => total("0CG") > total("0CF"),
    message: "Ne peut dépasser le nombre d'enfants à charge (0CF).",
  },
  {
    code: "0CI",
    when: ({ total }) => total("0CI") > total("0CH"),
    message: "Ne peut dépasser le nombre d'enfants en résidence alternée (0CH).",
  },
];

/** Errors by box, at most one each: what the box holds comes before how it fits with the others. */
export function findErrors(form: FormState): Record<string, string> {
  const { amounts, taxParameters } = form;
  const errors: Record<string, string> = {};
  const report = (code: string, message: string | null) => {
    if (message) errors[code] ??= message;
  };
  for (const code of NUMERIC_BOXES) report(code, amountError(code, amounts[code], taxParameters));
  for (const code of BIRTH_YEAR_BOXES) report(code, birthYearError(amounts[code], taxParameters));
  for (const { code, when, message } of CONSISTENCY_RULES) if (when(form)) report(code, message);
  return errors;
}
