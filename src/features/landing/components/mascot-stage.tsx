"use client";
import { useEffect, useRef, type ReactNode } from "react";

import { directMascot } from "@/features/landing/director";
import { MascotFigure } from "@/features/mascot/components/mascot-figure";
import { prefersReducedMotion } from "@/lib/prefers-reduced-motion";

/** One demonstration of the home page, played elsewhere by the mascot. In light colours, like the page it draws. */
export function MascotStage({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const mascot = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!stage.current || !mascot.current || prefersReducedMotion()) return;
    return directMascot(stage.current, mascot.current);
  }, []);

  return (
    <div ref={stage} data-theme="light" className="relative text-foreground">
      <MascotFigure ref={mascot} roaming />
      {children}
    </div>
  );
}
