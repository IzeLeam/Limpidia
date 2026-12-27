"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { Corps } from "@/features/mascot/components/mascot";
import { animer, attends, jouer, type Point } from "@/features/mascot/motion";

// La régie de l'accueil : une seule mascotte pour toute la page. Elle va jouer la scène de la section à l'écran,
// s'en va par un bord dès que le visiteur touche une commande, et revient après 60 s sans contact.
// Avec « réduire les animations », rien ne démarre : chaque section reste dans son état final.
// Ses déplacements et son regard sont ceux de toutes les pages (lib/mascotte.ts) ; ici, une allure vive.
const ALLURE = 900;
const DEBUT = 2500;
const REPRISE = 60_000;

// Un élément de la scène, ou un point de l'écran
type Cible = string | (() => Point);

export type Acteur = {
  attends: (ms: number) => Promise<void>;
  /** Regarde la cible, puis y va ; `place` : où se poser dans l'élément (0 à 1, centre par défaut) */
  va: (cible: Cible, place?: Point) => Promise<void>;
  /** Appuie sur place ; l'élément souligné prend un lavis */
  appuie: (souligne?: string) => void;
  /** Suit un geste image par image : `image` reçoit l'avancée adoucie (0 à 1) et rend le point de l'écran où se tenir */
  glisse: (ms: number, image: (p: number) => Point) => Promise<void>;
  /** S'écarte un peu en regardant la cible */
  flane: (regard: string) => void;
  saute: () => void;
};
type Scene = (a: Acteur) => Promise<void>;
const roles = new Map<HTMLElement, { jouer: Scene; enScene: (oui: boolean) => void }>();

/** Confie une scène à la mascotte, rejouée en boucle tant que `ref` est la section à l'écran. Rend vrai pendant la démonstration. */
export function useScene(ref: RefObject<HTMLElement | null>, scene: Scene) {
  const [demo, setDemo] = useState(false);
  const derniere = useRef(scene);
  useEffect(() => { derniere.current = scene; });
  useEffect(() => {
    const el = ref.current!;
    roles.set(el, { jouer: (a) => derniere.current(a), enScene: setDemo });
    return () => { roles.delete(el); };
  }, [ref]);
  return demo;
}

// Les textes `.leve` montent de derrière un cache, les blocs `.entre` en fondu, quand leur haut passe 88 % de la hauteur d'écran.
// Sans script, ils restent visibles.
function leverLesTextes(page: HTMLElement) {
  const textes = page.querySelectorAll<HTMLElement>(".leve, .entre, .ruban");
  for (const t of textes) if (t.getBoundingClientRect().top < innerHeight * 0.88) t.classList.add("vu");
  page.dataset.pret = "";
  const obs = new IntersectionObserver((entrees) => {
    for (const e of entrees) if (e.isIntersecting) { e.target.classList.add("vu"); obs.unobserve(e.target); }
  }, { rootMargin: "0px 0px -12% 0px" });
  for (const t of textes) obs.observe(t);
  return () => obs.disconnect();
}

export function Regie() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current!, page = el.parentElement!;
    const m = animer(el, { allure: ALLURE, entree: "droite" });
    const lavis = getComputedStyle(page).getPropertyValue("--accent-wash").trim() || "transparent";
    let premiere = true;
    let active: HTMLElement | null = null;
    let enCours: AbortController | null = null;
    let depart = 0, reprise = 0;

    const acteur = (scene: HTMLElement, signal: AbortSignal): Acteur => {
      const point = (cible: Cible, [fx, fy]: Point = [0.5, 0.5]): Point => {
        if (typeof cible === "function") return cible();
        const r = scene.querySelector(cible)!.getBoundingClientRect();
        return [r.left + r.width * fx, r.top + r.height * fy];
      };
      const cachee = () => {
        const r = scene.getBoundingClientRect();
        return document.hidden || r.bottom < 0 || r.top > innerHeight;
      };
      return {
        attends: (ms) => attends(ms, signal),
        async va(cible, place) {
          while (cachee()) await attends(500, signal);
          await m.va(() => point(cible, place), signal);
        },
        appuie(souligne) {
          m.appuie();
          if (souligne) scene.querySelector(souligne)?.animate([{ backgroundColor: lavis, offset: 0 }], { duration: 1600, easing: "ease-out" });
        },
        glisse: (ms, image) => m.glisse(ms, image, signal),
        flane: (regard) => m.flane(point(regard)),
        saute: m.saute,
      };
    };

    const lancer = (scene: HTMLElement) => {
      const role = roles.get(scene);
      if (!role) return;
      clearTimeout(reprise);
      enCours?.abort();
      role.enScene(true);
      el.classList.toggle("sur-encre", !!scene.closest(".bande"));
      enCours = jouer(async (signal) => {
        signal.addEventListener("abort", () => role.enScene(false));
        const a = acteur(scene, signal);
        if (premiere && scene.closest(".accueil-hero")) await a.attends(DEBUT);
        premiere = false;
        for (;;) await role.jouer(a);
      });
    };

    // La section active est celle qui croise le milieu de l'écran, ou la plus proche
    const choisir = () => {
      const ligne = innerHeight * 0.55;
      let mieux: HTMLElement | null = null, ecart = Infinity;
      for (const s of roles.keys()) {
        const r = s.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const d = Math.max(r.top - ligne, ligne - r.bottom, 0);
        if (d < ecart) { mieux = s; ecart = d; }
      }
      if (!mieux || mieux === active) return;
      const scene = active = mieux;
      enCours?.abort();
      clearTimeout(depart);
      // Le temps qu'un défilement rapide passe son chemin
      depart = window.setTimeout(() => lancer(scene), 180);
    };

    // Seul un vrai contact avec une commande arrête la démonstration ; survoler la page ne compte pas
    const contact = (e: Event) => {
      const cible = e.target as Element;
      if (!active?.contains(cible) || !cible.closest("button, input, a")) return;
      enCours?.abort();
      clearTimeout(depart);
      clearTimeout(reprise);
      m.sors();
      reprise = window.setTimeout(() => { if (active) lancer(active); }, REPRISE);
    };

    const baisser = leverLesTextes(page);
    // Les sections s'inscrivent dans leurs propres effets, juste après celui-ci
    const premier = requestAnimationFrame(choisir);
    window.addEventListener("scroll", choisir, { passive: true });
    window.addEventListener("resize", choisir);
    page.addEventListener("pointerdown", contact, { passive: true });
    page.addEventListener("keydown", contact);
    return () => {
      baisser();
      cancelAnimationFrame(premier);
      enCours?.abort();
      m.arrete();
      clearTimeout(depart);
      clearTimeout(reprise);
      window.removeEventListener("scroll", choisir);
      window.removeEventListener("resize", choisir);
      page.removeEventListener("pointerdown", contact);
      page.removeEventListener("keydown", contact);
    };
  }, []);
  return <span className="mascotte volante" ref={ref} aria-hidden><Corps /></span>;
}
