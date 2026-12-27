"use client";
import { useLayoutEffect, useRef } from "react";
import { animer, attends, jouer, type Mascotte as Animee, type Point } from "@/features/mascot/motion";

// Son corps. Elle illustre, sans rien dire de plus que le texte : le poser dans un élément masqué aux lecteurs d'écran.
export const Corps = () => (
  <>
    <span className="bout"><span className="yeux"><i /><i /></span></span>
    <span className="onde" />
  </>
);

// Dans le guide : elle se tient à côté de ce qu'elle dit, et y vient depuis la question précédente
export function Mascotte({ allure = 900 }: { allure?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const m = animer(ref.current!, { allure });
    const trajet = jouer((signal) => m.va(m.origine, signal));
    return () => { trajet.abort(); m.arrete(); };
  }, [allure]);
  return <span className="mascotte" ref={ref} aria-hidden><Corps /></span>;
}

// Là où elle peut se poser sans rien cacher : le blanc à droite d'un intitulé de rubrique, et la gouttière avant le relevé
function perchoirs(hote: HTMLElement): Point[] {
  const places: Point[] = [];
  for (const s of hote.querySelectorAll("summary")) {
    const r = s.getBoundingClientRect();
    if (!r.height) continue; // rubrique repliée
    const texte = document.createRange();
    texte.selectNodeContents(s);
    const debut = texte.getBoundingClientRect().right + 35, fin = r.right - 45;
    if (fin > debut) for (let i = 0; i < 2; i++) places.push([debut + Math.random() * (fin - debut), r.y + r.height / 2]);
  }
  const releve = hote.parentElement?.nextElementSibling?.getBoundingClientRect();
  const h = hote.getBoundingClientRect();
  if (releve && releve.left - h.right > 36) {
    for (let y = h.top + 55; y < h.bottom - 15; y += 300) places.push([(h.right + releve.left) / 2, y + Math.random() * 200]);
  }
  return places;
}

// Dans le formulaire : elle entre par un bord, se balade de place en place, et vient se poser sur le « ? » qu'on touche.
// Elle vit dans la page, pas dans l'écran : si on défile, elle reste où elle est.
export function Baladeuse({ appelee, allure = 1200 }: { appelee: string | null; allure?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const mascotte = useRef<Animee>(null);
  useLayoutEffect(() => {
    const m = mascotte.current = animer(ref.current!, { allure });
    return m.arrete;
  }, [allure]);

  useLayoutEffect(() => {
    const m = mascotte.current!, hote = ref.current!.parentElement!;
    if (appelee) {
      const bouton = hote.querySelector(".appel-aide[aria-expanded=true]")!;
      const place = (): Point => {
        const r = bouton.getBoundingClientRect();
        return [r.x + r.width / 2, r.y + r.height / 2];
      };
      // Le formulaire change de taille (rubrique repliée, message) : elle reste sur sa case
      const suivi = new ResizeObserver(() => m.cale(place()));
      const venue = jouer(async (signal) => {
        await m.va(place, signal, 700); // on l'attend : elle presse le pas
        m.appuie();
        suivi.observe(hote);
      });
      return () => { venue.abort(); suivi.disconnect(); };
    }

    const balade = jouer(async (signal) => {
      await attends(m.estDehors() ? 700 : 1200, signal);
      for (;;) {
        const [x, y] = m.ici(), h = hote.getBoundingClientRect();
        const places = perchoirs(hote).filter((p) => (m.estDehors()
          ? p[1] > 75 && p[1] < innerHeight - 75
          : Math.abs(p[1] - y) < 420 && Math.abs(p[1] - y) + Math.abs(p[0] - x) > 60));
        const p = places[Math.floor(Math.random() * places.length)];
        if (p) await m.va(() => { const r = hote.getBoundingClientRect(); return [p[0] + r.x - h.x, p[1] + r.y - h.y]; }, signal);
        // « Réduire les animations » : elle se pose une fois et n'en bouge plus
        if (p && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        await attends(2800 + Math.random() * 3700, signal);
      }
    });
    return () => balade.abort();
  }, [appelee, allure]);
  return <span className="mascotte volante" ref={ref} aria-hidden><Corps /></span>;
}
