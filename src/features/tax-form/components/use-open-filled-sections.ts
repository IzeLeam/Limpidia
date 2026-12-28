import { useEffect, type RefObject } from "react";

import { parseAmount } from "@/features/tax-form/answers";

function hasAnswer(section: Element) {
  if (section.querySelector("input[type=checkbox]:checked, [data-changed]")) return true;
  const inputs = section.querySelectorAll<HTMLInputElement>("input[inputmode]");
  return [...inputs].some((input) => parseAmount(input.value) > 0);
}

/** On arrival, opens every section that holds an amount, a ticked box or a change. The member then folds as they like. */
export function useOpenFilledSections(formRef: RefObject<HTMLFormElement | null>) {
  useEffect(() => {
    for (const section of formRef.current?.querySelectorAll("details") ?? [])
      if (hasAnswer(section)) section.open = true;
  }, [formRef]);
}
