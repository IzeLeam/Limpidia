"use client";
import { useLayoutEffect, useRef } from "react";

import { animateMascot, type Mascot } from "@/features/mascot/animate-mascot";
import { visitOpenHelp, wander } from "@/features/mascot/wandering";

import { MascotFigure } from "./mascot-figure";

/** In the tax form: it comes in from a side, wanders from place to place, and lands on the help button that is opened. */
export function WanderingMascot({
  calledTo,
  pace = 1200,
}: {
  calledTo: string | null;
  pace?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const animated = useRef<Mascot>(null);

  useLayoutEffect(() => {
    if (!ref.current) return;
    const mascot = animateMascot(ref.current, { pace });
    animated.current = mascot;
    return mascot.stop;
  }, [pace]);

  useLayoutEffect(() => {
    const mascot = animated.current;
    const host = ref.current?.parentElement;
    if (!mascot || !host) return;
    return calledTo ? visitOpenHelp(mascot, host) : wander(mascot, host);
  }, [calledTo, pace]);

  return <MascotFigure ref={ref} roaming />;
}
