"use client";
import { useLayoutEffect, useRef } from "react";

// Le corps seul : la démonstration de l'accueil le déplace elle-même
export const Corps = () => (
  <>
    <span className="bout"><span className="yeux"><i /><i /></span></span>
    <span className="onde" />
  </>
);

// D'où elle part : chaque apparition reprend la place que la précédente vient de quitter
let quittee: { x: number; y: number; quand: number } | null = null;

// Il n'y en a qu'une à l'écran. Là où ce composant apparaît, elle arrive en glissant, puis suit la souris des yeux.
// Elle illustre, sans rien dire de plus que le texte : masquée aux lecteurs d'écran.
export function Mascotte() {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    const yeux = el.querySelector<HTMLElement>(".yeux")!;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ici = el.getBoundingClientRect();
    if (!calme && quittee && performance.now() - quittee.quand < 300) {
      // Partie de loin, elle entre par le bord de l'écran
      const y = Math.min(innerHeight + 30, Math.max(-60, quittee.y));
      el.animate([{ translate: `${quittee.x - ici.x}px ${y - ici.y}px` }, { translate: "0 0" }], { duration: 620, easing: "cubic-bezier(0.45, 0, 0.2, 1)" });
      el.querySelector(".onde")!.animate([{ transform: "scale(0.6)", opacity: 0.7 }, { transform: "scale(2)", opacity: 0 }], { duration: 600, delay: 600, easing: "ease-out" });
    }
    const suivre = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - r.x - r.width / 2, dy = e.clientY - r.y - r.height / 2, n = Math.hypot(dx, dy);
      if (n > r.width) yeux.style.translate = `${(dx / n) * 3}px ${(dy / n) * 3}px`;
    };
    if (!calme) window.addEventListener("pointermove", suivre, { passive: true });
    return () => {
      window.removeEventListener("pointermove", suivre);
      const { x, y } = el.getBoundingClientRect();
      quittee = { x, y, quand: performance.now() };
    };
  }, []);
  return <span className="mascotte" ref={ref} aria-hidden><Corps /></span>;
}
