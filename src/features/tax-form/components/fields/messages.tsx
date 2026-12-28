import type { ReactNode } from "react";

import { InlineButton } from "@/components/ui/inline-button";
import type { Box } from "@/features/tax-form/components/tax-form-context";
import { describeAnswer } from "@/features/tax-form/describe-answer";
import { cn } from "@/lib/cn";

/** What a member must know about their answers without asking. Renders nothing when there is nothing to say. */
export function Notice({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <p className="mt-1.5 mb-3.5 max-w-[62ch] text-[13.5px] text-accent" role="status">
      {children}
    </p>
  );
}

export const errorId = (code: string) => `e-${code}`;

/** The error of a box, or the notice about it. */
export function BoxMessage({
  code,
  box: { error, notice },
  className,
}: {
  code: string;
  box: Box;
  className?: string;
}) {
  if (!error) return <Notice>{notice}</Notice>;
  return (
    <p className={cn("mt-[5px] text-[13px] text-danger", className)} id={errorId(code)}>
      {error}
    </p>
  );
}

/** In a scenario, the answer of the tax file under the one that replaces it. */
export function BaseAnswer({ box }: { box: Box }) {
  if (!box.isChanged) return null;
  return (
    <p className="mt-[5px] flex items-baseline gap-2.5 text-[13px] text-muted">
      Dossier : {describeAnswer(box.baseValue)}
      <InlineButton onClick={box.restore}>Rétablir</InlineButton>
    </p>
  );
}
