"use client";
import { useEffect, useRef, type KeyboardEvent, type ReactNode, type SubmitEvent } from "react";

import { cn } from "@/lib/cn";

// On one column, with the blur, less than the page margin: the page does not widen during the entrance
const ENTER_FROM_RIGHT = "[--enter-from:8px] min-[921px]:[--enter-from:36px]";
const ENTER_FROM_LEFT = "[--enter-from:-8px] min-[921px]:[--enter-from:-36px]";

/** The stage of the current step: it enters from the side the member is heading to, takes the focus, and Enter moves on. */
export function GuideScene({
  stepId,
  isGoingBack,
  canSubmit,
  onAdvance,
  children,
}: {
  stepId: string;
  isGoingBack: boolean;
  canSubmit: boolean;
  onAdvance: () => void;
  children: ReactNode;
}) {
  const form = useRef<HTMLFormElement>(null);
  const openingStepId = useRef<string | null>(stepId);

  // Each new question focuses its first amount. On a touch screen the title takes the focus instead, so that the
  // keyboard does not open unasked. The step the guide opens on takes nothing.
  useEffect(() => {
    if (openingStepId.current === stepId) return;
    openingStepId.current = null;
    const firstAmount = matchMedia("(pointer: fine)").matches
      ? form.current?.querySelector<HTMLElement>("input[inputmode]")
      : null;
    const target = firstAmount ?? form.current?.querySelector<HTMLElement>("h1");
    target?.focus({ preventScroll: true });
    scrollTo({ top: 0 });
  }, [stepId]);

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    if (canSubmit) onAdvance();
  };

  // The title has the focus when there is nothing to type
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" || !(event.target instanceof HTMLHeadingElement)) return;
    event.preventDefault();
    onAdvance();
  };

  return (
    <form
      key={stepId}
      ref={form}
      className={cn(
        "max-w-[720px] animate-enter-step",
        isGoingBack ? ENTER_FROM_LEFT : ENTER_FROM_RIGHT,
      )}
      noValidate
      autoComplete="off"
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
    >
      {children}
    </form>
  );
}

export function SceneTitle({ children }: { children: ReactNode }) {
  return (
    <h1
      tabIndex={-1}
      className="font-serif text-[clamp(2.125rem,4.2vw,3.75rem)] leading-[1.05] font-[420] tracking-[-0.02em] text-balance italic outline-none"
    >
      {children}
    </h1>
  );
}

/** The buttons at the bottom of a step, the main one first. */
export function SceneActions({ children }: { children: ReactNode }) {
  return (
    <div className="mt-9 flex flex-wrap items-center gap-2.5 max-[481px]:*:flex-1 max-[481px]:*:first:flex-[1_0_100%]">
      {children}
    </div>
  );
}
