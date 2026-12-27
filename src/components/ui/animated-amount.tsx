"use client";
import { useEffect, useRef, useState } from "react";
import { eur } from "@/features/tax-form/model";

const DUREE = 450;

// Le montant défile de l'ancienne valeur à la nouvelle ; les lecteurs d'écran n'entendent que la valeur finale.
export function Defilant({ valeur, depuis = valeur }: { valeur: number; depuis?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const affiche = useRef(depuis);
  // Texte écrit une seule fois par React : l'animation le pilote ensuite
  const [initiale] = useState(depuis);
  useEffect(() => {
    const el = ref.current;
    const depart = affiche.current;
    if (!el || depart === valeur) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      affiche.current = valeur;
      el.textContent = eur(valeur);
      el.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const pas = (t: number) => {
      const p = Math.min(1, (t - t0) / DUREE);
      affiche.current = p < 1 ? depart + (valeur - depart) * (1 - (1 - p) ** 3) : valeur;
      el.textContent = eur(affiche.current);
      if (p < 1) raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [valeur]);
  return (
    <>
      <span className="sr-only">{eur(valeur)}</span>
      <span ref={ref} aria-hidden>{eur(initiale)}</span>
    </>
  );
}
