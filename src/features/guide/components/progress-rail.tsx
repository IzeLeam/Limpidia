import type { CSSProperties } from "react";

import { type Question } from "@/features/guide/questions/question";
import { cn } from "@/lib/cn";

import styles from "./progress-rail.module.css";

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
      className={styles.rail}
      style={{ "--guide-steps-done": progress } as CSSProperties}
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
          className={styles.segment}
          style={{ "--index": index } as CSSProperties}
        >
          {index === stepIndex && (
            <em className={cn(styles.name, index >= steps.length / 2 && styles.alignedRight)}>
              {step.name}
            </em>
          )}
        </span>
      ))}
    </div>
  );
}
