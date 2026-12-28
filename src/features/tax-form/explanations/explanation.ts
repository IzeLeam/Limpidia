import { type TaxParameters } from "@/features/tax-engine/parameters";
import { type AnswerCode } from "@/features/tax-form/boxes";

/** What the mascot says about a box: a situation the visitor recognises, then what the box changes and where to find the figure. */
export type Explanation = [question: string, answer: string];

/** Explanations by box code. Those that quote an amount or a year are built from the tax parameters. */
export type ExplanationSection = Partial<
  Record<AnswerCode, Explanation | ((parameters: TaxParameters) => Explanation)>
>;
