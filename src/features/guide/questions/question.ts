import { amountOf, type Answers } from "@/features/tax-form/answers";

export type QuestionId =
  | "familyStatus"
  | "wages"
  | "partnerWages"
  | "children"
  | "singleParent"
  | "checklist"
  | "pensions"
  | "untaxedIn2025"
  | "rents"
  | "investments"
  | "donations"
  | "homeHelp"
  | "childcare"
  | "schooling"
  | "retirementPlan"
  | "alimony"
  | "unionDues"
  | "withheldTax";

/** One amount to type, written in the box `code` of the form. */
export type Field = { code: string; label: string; when?: (answers: Answers) => boolean };

/** One answer to pick, and what it writes in the form. */
export type Option = { id: string; label: string; note?: string; answers: Answers };

/** Option picked for each question during this visit. */
export type Choices = Record<string, string>;

export type Question = {
  id: QuestionId;
  /** On the statement. */
  name: string;
  title: (incomeYear: number) => string;
  help?: string;
  /** Where to find the figure. */
  where?: string;
  /** Asked only then. */
  when?: (answers: Answers, choices: Choices) => boolean;
  /** Line of the checklist: the question is asked only when it is ticked. */
  item?: string;
  options?: Option[];
  fields?: Field[];
  slider?: boolean;
  /** Counted thing, when the fields are not amounts. */
  unit?: string;
};

export const hasDependentChildren = (answers: Answers) =>
  amountOf(answers, "0CF") + amountOf(answers, "0DJ") > 0;
export const hasSharedCustody = (answers: Answers) => amountOf(answers, "0CH") > 0;
export const hasChildren = (answers: Answers) =>
  hasDependentChildren(answers) || hasSharedCustody(answers);
