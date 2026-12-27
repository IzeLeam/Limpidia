"use client";
import { useEffect, useRef } from "react";

const DUREE = 1400;
const groupe = new Intl.NumberFormat("fr-FR");

/** Compte de zéro à la valeur, une fois, quand le chiffre arrive à l'écran ; sans script, la valeur est déjà là */
export function Compte({ valeur }: { valeur: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < innerHeight * 0.88) return;
    let raf = 0;
    const ecrire = (n: number) => { el.textContent = groupe.format(Math.round(n)); };
    ecrire(0);
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      const t0 = performance.now();
      const pas = (t: number) => {
        const p = Math.min(1, Math.max(0, (t - t0) / DUREE));
        ecrire(valeur * (1 - (1 - p) ** 4));
        if (p < 1) raf = requestAnimationFrame(pas);
      };
      raf = requestAnimationFrame(pas);
    }, { rootMargin: "0px 0px -12% 0px" });
    obs.observe(el);
    return () => { obs.disconnect(); cancelAnimationFrame(raf); ecrire(valeur); };
  }, [valeur]);
  return <span ref={ref}>{groupe.format(valeur)}</span>;
}
