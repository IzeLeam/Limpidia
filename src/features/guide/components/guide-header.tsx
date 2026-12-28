import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { type Question } from "@/features/guide/questions/question";

import { ProgressRail } from "./progress-rail";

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
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 lg:flex-nowrap lg:gap-5">
      <Button
        type="button"
        variant="quiet"
        className="-ml-3 px-3 disabled:pointer-events-none disabled:opacity-35"
        disabled={stepIndex === 0}
        onClick={() => onGoTo(steps[stepIndex - 1].id)}
      >
        <svg
          viewBox="0 0 12 12"
          className="size-3 fill-none stroke-current stroke-2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M7.5 2.5 4 6l3.5 3.5" />
        </svg>
        Retour
      </Button>
      <ProgressRail steps={steps} stepIndex={stepIndex} progress={progress} />
      <span className="ml-auto lg:ml-0">{statusIndicator}</span>
      <Button type="button" className="px-3" onClick={onClose}>
        {isFinished ? "Fermer" : "Finir plus tard"}
      </Button>
    </div>
  );
}
