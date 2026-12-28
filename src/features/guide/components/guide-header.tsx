import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { type Question } from "@/features/guide/questions/question";
import { cn } from "@/lib/cn";

import { ProgressRail } from "./progress-rail";

// Only the dot: the word changes length and would push « Finir plus tard » to the next line. An error keeps its text.
const HIDE_STATUS_TEXT = "max-[481px]:[&>:not(.text-danger)]:text-[0px]";

export function GuideHeader({
  steps,
  stepIndex,
  progress,
  statusIndicator,
  onGoTo,
  onClose,
}: {
  steps: Question[];
  stepIndex: number;
  progress: number;
  statusIndicator: ReactNode;
  onGoTo: (stepId: string) => void;
  onClose: () => void;
}) {
  const isFinished = stepIndex === steps.length;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 min-[921px]:flex-nowrap min-[921px]:gap-5">
      <Button
        type="button"
        variant="quiet"
        className="-ml-3 px-3 disabled:pointer-events-none disabled:opacity-35"
        disabled={stepIndex === 0}
        onClick={() => onGoTo(steps[stepIndex - 1].id)}
      >
        <svg
          viewBox="0 0 12 12"
          className="size-3 fill-none stroke-current stroke-[1.6]"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M7.5 2.5 4 6l3.5 3.5" />
        </svg>
        Retour
      </Button>
      <ProgressRail steps={steps} stepIndex={stepIndex} progress={progress} />
      <span className={cn("ml-auto min-[921px]:ml-0", HIDE_STATUS_TEXT)}>{statusIndicator}</span>
      <Button type="button" className="px-3" onClick={onClose}>
        {isFinished ? "Fermer" : "Finir plus tard"}
      </Button>
    </div>
  );
}
