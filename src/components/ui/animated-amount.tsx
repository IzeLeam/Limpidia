"use client";
import { useEffect, useRef, useState } from "react";

import { formatEuros } from "@/lib/format";

const DURATION_MS = 450;

// Le montant défile de l'ancienne valeur à la nouvelle ; les lecteurs d'écran n'entendent que la valeur finale.
export function AnimatedAmount({ value, from = value }: { value: number; from?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const displayed = useRef(from);
  // Texte écrit une seule fois par React : l'animation le pilote ensuite
  const [initiale] = useState(from);
  useEffect(() => {
    const el = ref.current;
    const startAmount = displayed.current;
    if (!el || startAmount === value) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      displayed.current = value;
      el.textContent = formatEuros(value);
      el.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const pas = (t: number) => {
      const p = Math.min(1, (t - t0) / DURATION_MS);
      displayed.current = p < 1 ? startAmount + (value - startAmount) * (1 - (1 - p) ** 3) : value;
      el.textContent = formatEuros(displayed.current);
      if (p < 1) raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <>
      <span className="sr-only">{formatEuros(value)}</span>
      <span ref={ref} aria-hidden>
        {formatEuros(initiale)}
      </span>
    </>
  );
}
