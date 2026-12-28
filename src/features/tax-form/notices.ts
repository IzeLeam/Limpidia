import { type TaxParameters } from "@/features/tax-engine/parameters";
import { formatEuros } from "@/lib/format";

import {
  ANNUITY_CREDIT_BOXES,
  type CheckboxCode,
  CHECKBOXES,
  isOneOf,
  type NumberCode,
} from "./boxes";
import { type FormState } from "./form-state";
import { MEMBER_BOXES, type MemberRow } from "./grid-rows";

const MAX_HELPED_PARENTS = 9;
const WAGE_ROWS_WITH_EXPENSES: MemberRow[] = [
  "wages",
  "householdEmployers",
  "authorRights",
  "unemployment",
  "foreignWagesWithCredit",
  "foreignWages",
];

type NoticeCode = NumberCode | CheckboxCode;
/** A message for each filled box of the list, when the condition holds. */
type NoticeRule = {
  codes: readonly NoticeCode[];
  when: (form: FormState) => boolean;
  message: string;
};

const HOME_HELP_RULES: NoticeRule[] = [
  {
    codes: ["7DR", "7DL", "7DQ", "7DG"],
    when: ({ total }) => total("7DB") <= 0,
    message: "Remplissez aussi vos dépenses (7DB) : sans elles, cette case est refusée.",
  },
  {
    codes: ["7DL"],
    when: ({ total }) => total("7DL") > MAX_HELPED_PARENTS,
    message: "Neuf ascendants au plus.",
  },
];

const compensatoryAllowanceRules = ({ incomeYear, reductions }: TaxParameters): NoticeRule[] => [
  {
    codes: ["7WN", "7WO"],
    when: ({ total }) => total("7WN") <= 0 || total("7WO") <= 0,
    message: "Les cases 7WN et 7WO vont ensemble : remplissez les deux.",
  },
  {
    codes: ["7WN"],
    when: ({ total }) => total("7WN") > total("7WO"),
    message: "Ne peut dépasser le total décidé (7WO).",
  },
  {
    codes: ["7WM"],
    when: ({ total }) => total("7WN") <= 0 || total("7WM") < total("7WN"),
    message: "À remplir avec les sommes versées (7WN), et au moins égale à elles.",
  },
  {
    codes: ["7WP"],
    when: ({ total }) => total("7WN", "7WO") > 0,
    message: `Ne se cumule pas avec les versements de ${incomeYear} (7WN et 7WO).`,
  },
  {
    codes: ["7WP"],
    when: ({ total }) => total("7WP") > reductions.compensatoryAllowance.cap,
    message: `Au plus ${formatEuros(reductions.compensatoryAllowance.cap)}.`,
  },
];

const RETIREMENT_AND_RENTAL_RULES: NoticeRule[] = [
  {
    codes: ["6QR"],
    when: ({ total }) => total("6PS") <= 0 || total("6PT") <= 0,
    message: "Remplissez les plafonds des deux déclarants (6PS et 6PT).",
  },
  {
    codes: ["4EA"],
    when: ({ total }) => total("4BE") > 0,
    message: "Ne se cumule pas avec le micro-foncier (4BE).",
  },
  {
    codes: ["4EB"],
    when: ({ total }) => total("4BA", "4BB", "4BC") > 0,
    message: "Ne se cumule pas avec le régime réel (4BA à 4BC).",
  },
  {
    codes: ANNUITY_CREDIT_BOXES,
    when: () => true,
    message: "Le simulateur officiel ne calcule pas ces rentes : notre montant reste à vérifier.",
  },
];

const ACTUAL_EXPENSES_RULES = MEMBER_BOXES.map((boxes): NoticeRule => ({
  codes: [boxes.actualExpenses],
  when: ({ total }) => WAGE_ROWS_WITH_EXPENSES.every((row) => total(boxes[row]) === 0),
  message: "Remplissez aussi les salaires correspondants.",
}));

/** Answers the official site refuses, by box: shown under it, but the estimate goes on. */
export function findNotices(form: FormState): Record<string, string> {
  const { amounts, checkboxes, taxParameters } = form;
  const isFilled = (code: NoticeCode) =>
    isOneOf(CHECKBOXES, code) ? checkboxes[code] : amounts[code] > 0;
  const rules = [
    ...HOME_HELP_RULES,
    ...compensatoryAllowanceRules(taxParameters),
    ...RETIREMENT_AND_RENTAL_RULES,
    ...ACTUAL_EXPENSES_RULES,
  ];
  const notices: Record<string, string> = {};
  for (const { codes, when, message } of rules) {
    if (!when(form)) continue;
    for (const code of codes.filter(isFilled)) notices[code] ??= message;
  }
  return notices;
}
