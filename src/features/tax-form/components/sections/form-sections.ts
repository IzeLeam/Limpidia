import type { ComponentType } from "react";

import { CreditFields } from "./credit-fields";
import { DeductionFields } from "./deduction-fields";
import { ExceptionalIncomeFields } from "./exceptional-income-fields";
import { HouseholdFields } from "./household-fields";
import { InvestmentFields } from "./investment-fields";
import { PensionFields } from "./pension-fields";
import { RentalFields } from "./rental-fields";
import { WageFields } from "./wage-fields";
import { WithholdingFields } from "./withholding-fields";

type FormSectionEntry = {
  title: string;
  Fields: ComponentType;
  /** Unfolded on arrival. The others open by themselves when they hold an answer. */
  isOpen?: boolean;
};

/** The sections of the form, numbered in this order. To add one: a file with its fields, and its line here. */
export const FORM_SECTIONS: FormSectionEntry[] = [
  { title: "État civil", Fields: HouseholdFields, isOpen: true },
  { title: "Traitements et salaires", Fields: WageFields, isOpen: true },
  { title: "Pensions, retraites, rentes", Fields: PensionFields },
  { title: "Capitaux mobiliers et plus-values", Fields: InvestmentFields },
  { title: "Revenus fonciers", Fields: RentalFields },
  { title: "Revenus exceptionnels ou différés", Fields: ExceptionalIncomeFields },
  { title: "Charges déductibles", Fields: DeductionFields },
  { title: "Réductions et crédits d'impôt", Fields: CreditFields },
  { title: "Divers et prélèvement à la source", Fields: WithholdingFields },
];
