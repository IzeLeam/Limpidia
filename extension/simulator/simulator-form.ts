import { prefersReducedMotion } from "@/lib/prefers-reduced-motion";
import {
  type AutofillReport,
  type AutofillRequest,
  type AutofillUpdate,
} from "@extension/messages";

import { type PageBox, planAutofill } from "./autofill-plan";

/** The member follows the boxes one by one, but a long tax file does not take longer than a short one. */
const TOTAL_MS = 5000;
const LONGEST_PAUSE_MS = 350;
/** Copper of the brand, and its light wash: the boxes written by the extension stay marked for the reading. */
const FILLED_STYLE = { outline: "2px solid #b57142", backgroundColor: "#f6e8da" };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The inputs of the page by name: one per box, several for a choice. */
function findInputs() {
  const inputs = [...document.querySelectorAll<HTMLInputElement>("input[name]")];
  return Map.groupBy(inputs, ({ name }) => name);
}

const isTickable = ({ type }: HTMLInputElement) => type === "radio" || type === "checkbox";

function readBox(inputs: HTMLInputElement[]): PageBox {
  const [first] = inputs;
  if (!isTickable(first))
    return {
      value: first.value.trim(),
      isInitial: first.value === first.defaultValue,
      isHidden: first.type === "hidden",
    };
  const ticked = inputs.find(({ checked }) => checked);
  return {
    value: first.type === "checkbox" ? (ticked ? "1" : "") : (ticked?.value ?? ""),
    isInitial: inputs.every(({ checked, defaultChecked }) => checked === defaultChecked),
    isHidden: false,
  };
}

/** Writes like the member would, and lets the page react. Returns the input that now holds the value. */
function writeBox(inputs: HTMLInputElement[], value: string) {
  const [first] = inputs;
  const target = first.type === "radio" ? inputs.find((input) => input.value === value) : first;
  if (!target) return;
  if (isTickable(target)) target.checked = !!value;
  else target.value = value;
  for (const type of ["input", "change"]) target.dispatchEvent(new Event(type, { bubbles: true }));
  target.dispatchEvent(new FocusEvent("blur"));
  Object.assign(target.style, value ? FILLED_STYLE : { outline: "", backgroundColor: "" });
  return target;
}

/** Fills in the form box after box, unless the member must first agree to lose what they typed. */
export async function fillForm(
  { fields, canReplace }: AutofillRequest,
  notify: (update: AutofillUpdate) => void,
): Promise<void> {
  const inputs = findInputs();
  const boxes = new Map([...inputs].map(([name, group]) => [name, readBox(group)]));
  const plan = planAutofill(fields, boxes);
  if (plan.alreadyTypedCount > 0 && !canReplace)
    return notify({ type: "already-typed", boxCount: plan.alreadyTypedCount });

  const write = ([name, value]: [string, string]) => writeBox(inputs.get(name) ?? [], value);
  plan.strayFields.forEach(write);

  const isVisible = ([name]: [string, string]) => !boxes.get(name)?.isHidden;
  const boxCount = plan.fields.filter(isVisible).length;
  const pause = Math.min(LONGEST_PAUSE_MS, TOTAL_MS / boxCount);
  const behavior = prefersReducedMotion() ? "instant" : "smooth";
  let filledCount = 0;
  for (const field of plan.fields) {
    const input = write(field);
    if (!isVisible(field)) continue;
    input?.scrollIntoView({ block: "center", behavior });
    filledCount += 1;
    notify({ type: "progress", filledCount, boxCount });
    await wait(pause);
  }
  const report: AutofillReport = { filledCount, missingBoxes: plan.missingBoxes };
  notify({ type: "done", ...report });
}
