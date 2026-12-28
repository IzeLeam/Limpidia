import type { CSSProperties } from "react";

import { type Question } from "@/features/guide/questions/question";
import { cn } from "@/lib/cn";

// Each segment fills up when the progress, counted in steps, runs through it: one after the other
const SEGMENT_FILL =
  "bg-[linear-gradient(var(--accent),var(--accent))] bg-size-[clamp(0%,(var(--progress)-var(--index))*100%,100%)_100%] bg-left bg-no-repeat";

/** One segment per question, to count what is left. Only the current step is named. */
export function ProgressRail({
  steps,
  stepIndex,
  progress,
}: {
  steps: Question[];
  stepIndex: number;
  progress: number;
}) {
  const currentStep: Question | undefined = steps[stepIndex];
  return (
    <div
      className="order-3 mt-1 mb-5 flex flex-[1_0_100%] gap-1 transition-[--progress] duration-560 ease-out-expo min-[921px]:order-none min-[921px]:my-0 min-[921px]:flex-1 min-[921px]:gap-1.5"
      style={{ "--progress": progress } as CSSProperties}
      role="progressbar"
      aria-label="Avancement du guide"
      aria-valuemin={0}
      aria-valuemax={steps.length}
      aria-valuenow={stepIndex}
      aria-valuetext={
        currentStep ? `Étape ${stepIndex + 1} sur ${steps.length} : ${currentStep.name}` : "Terminé"
      }
    >
      {steps.map((step, index) => (
        <span
          key={step.id}
          className={cn(
            "relative h-1.5 flex-1 animate-grow-in rounded-[3px] bg-[color-mix(in_srgb,var(--rule)_60%,var(--background))]",
            SEGMENT_FILL,
          )}
          style={{ "--index": index } as CSSProperties}
        >
          {index === stepIndex && (
            <em
              className={cn(
                "absolute top-3.5 animate-write text-[14px] leading-[1.2] whitespace-nowrap not-italic",
                index < steps.length / 2 ? "left-0" : "right-0",
              )}
            >
              {step.name}
            </em>
          )}
        </span>
      ))}
    </div>
  );
}
