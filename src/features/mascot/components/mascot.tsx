"use client";
import { useLayoutEffect, useRef } from "react";

import { animateMascot } from "@/features/mascot/animate-mascot";
import { play } from "@/features/mascot/motion";

import { MascotFigure } from "./mascot-figure";

/** In the guide: it stands beside what it says, and comes there from the previous question. */
export function Mascot({ pace = 900 }: { pace?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const mascot = animateMascot(ref.current, { pace });
    const trip = play((signal) => mascot.goTo(mascot.origin, signal));
    return () => {
      trip.abort();
      mascot.stop();
    };
  }, [pace]);
  return <MascotFigure ref={ref} />;
}
