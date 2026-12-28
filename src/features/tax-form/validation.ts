import { computeTax } from "@/features/tax-engine/compute-tax";
import { getTaxParameters } from "@/features/tax-engine/tax-years";

import { type Answers } from "./answers";
import {
  DONATION_CARRY_BOXES,
  INVESTMENT_LOSS_BOXES,
  LIFE_INSURANCE_LOSS_BOXES,
  LOAN_LOSS_BOXES,
} from "./boxes";
import { findErrors } from "./errors";
import { readForm } from "./form-state";
import { formTexts } from "./form-texts";
import { findNotices } from "./notices";

const yearHeaders = (codes: readonly string[], firstYear: number) =>
  codes.map((_, index) => String(firstYear + index));

/** Columns of the amounts carried forward, one per year. */
const carryForwardHeaders = (incomeYear: number) => ({
  investmentLossHeaders: yearHeaders(INVESTMENT_LOSS_BOXES, incomeYear - 6),
  loanLossHeaders: yearHeaders(LOAN_LOSS_BOXES, incomeYear - 4),
  lifeInsuranceLossHeaders: yearHeaders(LIFE_INSURANCE_LOSS_BOXES, incomeYear - 5),
  donationCarryHeaders: yearHeaders(DONATION_CARRY_BOXES, incomeYear - 5),
});

/** From the answers to the tax: what the form shows around each box, and the result unless a box is wrong. */
export function validateAnswers(answers: Answers) {
  const taxYear = String(answers.taxYear);
  const taxParameters = getTaxParameters(taxYear);
  const form = readForm(answers, taxParameters);
  const errors = findErrors(form);
  const ok = Object.keys(errors).length === 0;
  const engineAnswers = {
    ...form.amounts,
    ...form.checkboxes,
    familyStatus: answers.familyStatus,
    residence: answers.residence,
  };
  return {
    taxParameters,
    disabledBoxes: form.disabledBoxes,
    errors,
    notices: findNotices(form),
    texts: formTexts(form),
    ...carryForwardHeaders(taxParameters.incomeYear),
    ok,
    result: ok ? computeTax(engineAnswers, taxYear) : null,
  };
}

export type Validation = ReturnType<typeof validateAnswers>;
