import type { ReactNode } from "react";

import { SpeechBubble } from "@/features/mascot/components/speech-bubble";
import { useTaxForm } from "@/features/tax-form/components/tax-form-context";
import { cn } from "@/lib/cn";

import { isOfficialCode } from "./labels";

type Placement = "row" | "field" | "checkbox";

/** Fields go side by side on large screens and a label may take two lines: the "?" is then at the bottom, its bubble too. */
const PLACEMENTS: Record<Placement, { row?: string; button: string; bubble?: string }> = {
  row: { button: "-mt-[5px] -mb-[3px]" },
  checkbox: { button: "-mb-[3px]" },
  field: {
    row: "min-[1100px]:items-end",
    button: "-mt-[5px] -mb-[3px] min-[1100px]:-mt-2 min-[1100px]:mb-0",
    bubble: "min-[1100px]:top-[calc(100%-39px)]",
  },
};

/** A label and its "?": the mascot comes and sits on it, its bubble opens over the page without moving anything. */
export function WithHelp({
  code,
  placement = "row",
  children,
}: {
  code: string;
  placement?: Placement;
  children: ReactNode;
}) {
  const { explanations, explainedCode, toggleExplanation } = useTaxForm();
  const explanation = explanations[code];
  if (!explanation) return children;

  const [question, answer] = explanation;
  const isOpen = explainedCode === code;
  const bubbleId = `x-${code}`;
  const placed = PLACEMENTS[placement];
  return (
    <div className={cn("relative flex items-start justify-between gap-3", placed.row)}>
      {children}
      <button
        type="button"
        className={cn(
          "grid size-[30px] flex-none cursor-pointer place-items-center rounded-full font-serif text-[17px] leading-none text-accent transition-[background-color] duration-150 hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sage aria-expanded:text-transparent",
          placed.button,
        )}
        data-mascot-target
        aria-expanded={isOpen}
        aria-controls={isOpen ? bubbleId : undefined}
        aria-label={isOfficialCode(code) ? `Expliquer la case ${code}` : "Expliquer cette case"}
        onClick={() => toggleExplanation(code)}
      >
        ?
      </button>
      {isOpen && (
        <SpeechBubble
          floating
          heading={question}
          className={cn("text-[15px]", placed.bubble)}
          id={bubbleId}
        >
          {answer}
        </SpeechBubble>
      )}
    </div>
  );
}
