import { amountOf, isCouple } from "@/features/tax-form/answers";

import { EXPENSE_QUESTIONS } from "./questions/expenses";
import { HOUSEHOLD_QUESTIONS } from "./questions/household";
import { INCOME_QUESTIONS } from "./questions/income";
import { type Question } from "./questions/question";

const CHECKLIST: Question = {
  id: "checklist",
  name: "Votre année",
  title: (incomeYear) => `En ${incomeYear}, avez-vous…`,
  help: "Cochez ce qui vous concerne, on ne vous demandera que le montant.",
};

const WITHHELD_TAX: Question = {
  id: "withheldTax",
  name: "Déjà prélevé",
  title: () => "Combien vous a\u2060-\u2060t\u2060-\u2060on déjà prélevé ?",
  help: "C'est l'impôt déjà pris sur votre salaire ou sur votre compte. Avec lui, vous saurez ce qu'il reste à payer, ou ce qu'on vous rend.",
  where:
    "Sur la fiche de paie de décembre, le cumul annuel « impôt sur le revenu prélevé à la source ».",
  fields: [
    { code: "8HV", label: "Prélèvement à la source de l'année" },
    { code: "8IV", label: "Prélèvement à la source de votre conjoint", when: isCouple },
    {
      code: "8HW",
      label: "Acomptes d'impôt pris sur votre compte pour vos loyers",
      when: (answers) => amountOf(answers, "4BE") + amountOf(answers, "4BA") > 0,
    },
  ],
};

/** The guide, in the order it is asked. It has no data of its own: it reads and writes the answers of the form. */
export const QUESTIONS: Question[] = [
  ...HOUSEHOLD_QUESTIONS,
  CHECKLIST,
  ...INCOME_QUESTIONS,
  ...EXPENSE_QUESTIONS,
  WITHHELD_TAX,
];
