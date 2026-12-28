"use client";
import { useEffect, useRef, type ReactNode } from "react";

import { directMascot } from "@/features/landing/director";
import { revealOnScroll } from "@/features/landing/reveal-on-scroll";
import { MascotFigure } from "@/features/mascot/components/mascot-figure";
import { prefersReducedMotion } from "@/lib/prefers-reduced-motion";

/**
 * The home page's <main>: its content appears on scroll and the mascot demonstrates the section on screen.
 * With reduced motion nothing starts: every section stays in its final state.
 */
export function LandingMain({ children }: { children: ReactNode }) {
  const main = useRef<HTMLElement>(null);
  const mascot = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!main.current || !mascot.current) return;
    if (prefersReducedMotion()) return;
    const stopRevealing = revealOnScroll(main.current);
    const dismissMascot = directMascot(main.current, mascot.current);
    return () => {
      stopRevealing();
      dismissMascot();
    };
  }, []);

  return (
    // Safari before iOS 16 ignores overflow: clip
    <main
      ref={main}
      className="relative flex-1 overflow-x-clip not-supports-[overflow:clip]:overflow-x-hidden"
    >
      <MascotFigure ref={mascot} roaming />
      {children}
    </main>
  );
}
