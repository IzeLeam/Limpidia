import { isOfficialCode } from "@/features/tax-form/boxes";

type Field = [name: string, value: string];

/** A box as it stands in the page. A ticked box is worth "1", an empty one "". */
export type PageBox = {
  value: string;
  /** Still as the page came: "Célibataire" and "Métropole" are ticked from the start. */
  isInitial: boolean;
  /** The site fills some boxes by itself, out of sight. */
  isHidden: boolean;
};

// The site's names for the retirement cap: APS, and its hidden parts BPS, CPS and DPS, are box 6PS
const RETIREMENT_CAP = /^[A-D](P[STU])$/;
const LABELS: Partial<Record<string, string>> = {
  pre_situation_famille: "situation de famille",
  pre_situation_residence: "lieu de résidence",
};

const labelOf = (name: string) => LABELS[name] ?? name.replace(RETIREMENT_CAP, "6$1");
const isTaxBox = (name: string) => isOfficialCode(name) || RETIREMENT_CAP.test(name);

/** What to write so that the page holds the tax file and nothing else, before touching anything. */
export function planAutofill(fields: Field[], page: Map<string, PageBox>) {
  const wanted = new Map(fields);
  const typed = [...page].filter(([, box]) => box.value && !box.isInitial && !box.isHidden);
  const strayFields = typed
    .filter(([name]) => isTaxBox(name) && !wanted.has(name))
    .map(([name]): Field => [name, ""]);
  const replacedFields = typed.filter(
    ([name, { value }]) => wanted.has(name) && wanted.get(name) !== value,
  );
  const missingNames = fields.map(([name]) => name).filter((name) => !page.has(name));
  return {
    strayFields,
    fields: fields.filter(([name]) => page.has(name)),
    alreadyTypedCount: strayFields.length + replacedFields.length,
    missingBoxes: [...new Set(missingNames.map(labelOf))],
  };
}
