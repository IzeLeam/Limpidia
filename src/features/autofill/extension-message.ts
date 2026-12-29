import { z } from "zod";

import { type Answers } from "@/features/tax-form/answers";
import { officialFields } from "@/features/tax-form/declaration-lines";
import { validateAnswers } from "@/features/tax-form/validation";

/** What the extension receives: the boxes in clear, never the password nor the key. */
export const taxFileMessage = z.object({
  taxYear: z.string(),
  /** The tax year whose rules the simulator still applies, when it is not this one. */
  officialSiteTaxYear: z.string().optional(),
  fields: z.array(z.tuple([z.string(), z.string()])),
});

/** Sent by the page seen after a sign-in: the extension may show the simulator again. */
export const RETURN_TO_SIMULATOR = "return-to-simulator";

export type TaxFileMessage = z.infer<typeof taxFileMessage>;

/** Null while a box of the tax file is wrong. */
export function toExtensionMessage(answers: Answers): TaxFileMessage | null {
  const { disabledBoxes, result, taxParameters } = validateAnswers(answers);
  if (!result) return null;
  const { officialSiteTaxYear } = taxParameters;
  return {
    taxYear: result.taxYear,
    ...(officialSiteTaxYear && { officialSiteTaxYear }),
    fields: officialFields(answers, disabledBoxes),
  };
}
