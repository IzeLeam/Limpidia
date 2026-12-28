import { useEffect, useState, type RefObject } from "react";

import { prefersReducedMotion } from "@/lib/prefers-reduced-motion";

/** Which box the mascot is explaining. Its bubble stays open until the member touches something else than that box. */
export function useExplainedBox(formRef: RefObject<HTMLFormElement | null>) {
  const [explainedCode, setExplainedCode] = useState<string | null>(null);

  useEffect(() => {
    const form = formRef.current;
    if (!explainedCode || !form) return;

    form.querySelector("[data-speech-bubble]")?.scrollIntoView({
      block: "nearest",
      behavior: prefersReducedMotion() ? "instant" : "smooth",
    });

    const helpButton = form.querySelector("[data-mascot-target][aria-expanded=true]");
    const field = helpButton?.closest("[data-field]") ?? helpButton?.parentElement;
    const closeFromOutside = ({ target }: PointerEvent) => {
      if (!(target instanceof Element)) return;
      if (!field?.contains(target) && !target.closest("[data-mascot-target]"))
        setExplainedCode(null);
    };
    document.addEventListener("pointerdown", closeFromOutside);
    return () => document.removeEventListener("pointerdown", closeFromOutside);
  }, [explainedCode, formRef]);

  return {
    explainedCode,
    toggleExplanation: (code: string) =>
      setExplainedCode((current) => (current === code ? null : code)),
    closeExplanation: () => setExplainedCode(null),
  };
}
