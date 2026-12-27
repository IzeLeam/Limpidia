"use client";
import { useEffect, useRef, type KeyboardEvent, type ReactNode, type SubmitEvent } from "react";

import { cn } from "@/lib/cn";

import styles from "./guide-scene.module.css";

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
      className={cn(styles.scene, isGoingBack && styles.goingBack)}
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
  return <div className={styles.actions}>{children}</div>;
}
