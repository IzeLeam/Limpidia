"use client";
import { useLayoutEffect, useRef } from "react";

// Le corps seul : la démonstration de l'accueil le déplace elle-même
export const Corps = () => (
  <>
    <span className="bout"><span className="yeux"><i /><i /></span></span>
    <span className="onde" />
  </>
);

type Point = { x: number; y: number };
const TAILLE = 30;
const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// D'où elle part, à l'écran : la place que la précédente vient de quitter (guide, dossier), sinon le bord gauche
let quittee: (Point & { quand: number }) | null = null;
const quitter = (el: HTMLElement) => {
  const { x, y } = el.getBoundingClientRect();
  quittee = { x, y, quand: performance.now() };
};
const depart = (y: number): Point => (quittee && performance.now() - quittee.quand < 300 ? quittee : { x: -TAILLE - 20, y });

function regarder(el: HTMLElement, dx: number, dy: number) {
  const n = Math.hypot(dx, dy);
  if (n > TAILLE) el.querySelector<HTMLElement>(".yeux")!.style.translate = `${(dx / n) * 4}px ${(dy / n) * 4}px`;
}
function suivreSouris(el: HTMLElement) {
  if (calme()) return () => {};
  const suivre = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    regarder(el, e.clientX - r.x - TAILLE / 2, e.clientY - r.y - TAILLE / 2);
  };
  window.addEventListener("pointermove", suivre, { passive: true });
  return () => window.removeEventListener("pointermove", suivre);
}

// Trajet jusqu'à sa place (décalage de départ → 0), en petit saut
function glisser(el: HTMLElement, dx: number, dy: number, duration: number) {
  regarder(el, -dx, -dy);
  const saut = Math.min(46, Math.hypot(dx, dy) * 0.14);
  el.querySelector(".bout")!.animate(
    [{ transform: "none", easing: "ease-out" }, { transform: `translateY(${-saut}px)`, easing: "ease-in" }, { transform: "none" }], { duration });
  return el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration, easing: "cubic-bezier(0.45, 0, 0.2, 1)" });
}

// Dans le guide : elle se tient à côté de ce qu'elle dit.
// Elle illustre, sans rien dire de plus que le texte : masquée aux lecteurs d'écran.
export function Mascotte() {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    const ici = el.getBoundingClientRect();
    const de = depart(ici.y);
    if (!calme()) glisser(el, de.x - ici.x, de.y - ici.y, 620);
    const arreter = suivreSouris(el);
    return () => { arreter(); quitter(el); };
  }, []);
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
    const debut = texte.getBoundingClientRect().right + 20, fin = r.right - 60;
    if (fin > debut) for (let i = 0; i < 2; i++) places.push({ x: debut + Math.random() * (fin - debut), y: r.y + r.height / 2 - TAILLE / 2 });
  }
  const releve = hote.parentElement?.nextElementSibling?.getBoundingClientRect();
  const h = hote.getBoundingClientRect();
  if (releve && releve.left - h.right > TAILLE + 6) {
    const x = (h.right + releve.left - TAILLE) / 2;
    for (let y = h.top + 40; y < h.bottom - TAILLE; y += 300) places.push({ x, y: y + Math.random() * 200 });
  }
  return places;
}

// Dans le formulaire : elle entre par un bord, se balade de place en place, et vient se poser sur le « ? » qu'on touche.
// Elle vit dans la page, pas dans l'écran : si on défile, elle reste où elle est.
export function Baladeuse({ appelee }: { appelee: string | null }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!, hote = el.parentElement!;
    // Vers un point de l'écran, depuis là où on la voit ; partie de hors de l'écran, elle entre par le bord le plus proche
    const aller = (vers: Point, duree: (d: number) => number) => {
      const h = hote.getBoundingClientRect();
      const vu = el.getBoundingClientRect();
      const de = el.dataset.entree ? { x: vu.x, y: vu.y } : depart(vers.y);
      el.dataset.entree = "oui";
      if (vers.y > 0 && vers.y < innerHeight) de.y = Math.min(innerHeight + 10, Math.max(-TAILLE - 10, de.y));
      el.getAnimations().forEach((a) => a.cancel());
      el.style.translate = `${vers.x - h.x}px ${vers.y - h.y}px`;
      const dx = de.x - vers.x, dy = de.y - vers.y;
      return calme() ? null : glisser(el, dx, dy, duree(Math.hypot(dx, dy)));
    };

    if (appelee) {
      const bouton = hote.querySelector(".appel-aide[aria-expanded=true]")!;
      const place = () => {
        const r = bouton.getBoundingClientRect();
        return { x: r.x + (r.width - TAILLE) / 2, y: r.y + (r.height - TAILLE) / 2 };
      };
      aller(place(), () => 560)?.finished.then(() => {
        el.querySelector(".onde")!.animate([{ transform: "scale(0.6)", opacity: 0.7 }, { transform: "scale(2)", opacity: 0 }], { duration: 600, easing: "ease-out" });
      }, () => {});
      // Le formulaire change de taille (rubrique repliée, message) : elle reste sur sa case
      const suivi = new ResizeObserver(() => {
        const h = hote.getBoundingClientRect(), p = place();
        el.style.translate = `${p.x - h.x}px ${p.y - h.y}px`;
      });
      suivi.observe(hote);
      return () => suivi.disconnect();
    }

    let suite: ReturnType<typeof setTimeout>;
    const balade = () => {
      const y = el.getBoundingClientRect().y;
      const places = perchoirs(hote).filter((p) => (el.dataset.entree
        ? Math.abs(p.y - y) < 420 && Math.abs(p.y - y) + Math.abs(p.x - el.getBoundingClientRect().x) > 60
        : p.y > 60 && p.y < innerHeight - 90));
      const p = places[Math.floor(Math.random() * places.length)];
      if (p) aller(p, (d) => Math.min(2200, 600 + d * 1.6));
      // « Réduire les animations » : elle se pose une fois et n'en bouge plus
      if (!calme()) suite = setTimeout(balade, 2800 + Math.random() * 3700);
    };
    suite = setTimeout(balade, el.dataset.entree ? 1200 : 700);
    return () => clearTimeout(suite);
  }, [appelee]);
  useLayoutEffect(() => {
    const el = ref.current!;
    const arreter = suivreSouris(el);
    return () => { arreter(); if (el.dataset.entree) quitter(el); };
  }, []);
  return <span className="mascotte baladeuse" ref={ref} aria-hidden><Corps /></span>;
}
