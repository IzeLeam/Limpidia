"use client";
import { useEffect, useRef, useState, type RefObject } from "react";

import { MascotBody } from "@/features/mascot/components/mascot";
import { animateMascot, wait, play, type Point } from "@/features/mascot/motion";

// La régie de l'accueil : une seule mascotte pour toute la page. Elle va jouer la scène de la section à l'écran,
// s'en va par un bord dès que le visiteur touche une commande, et revient après 60 s sans contact.
// Avec « réduire les animations », rien ne démarre : chaque section reste dans son état final.
// Ses déplacements et son regard sont ceux de toutes les pages (lib/mascotte.ts) ; ici, une allure vive.
const PACE = 900;
const START_DELAY_MS = 2500;
const RESUME_DELAY_MS = 60_000;

// Un élément de la scène, ou un point de l'écran
type Target = string | (() => Point);

export type Actor = {
  wait: (ms: number) => Promise<void>;
  /** Regarde la cible, puis y va ; `place` : où se poser dans l'élément (0 à 1, centre par défaut) */
  goTo: (target: Target, place?: Point) => Promise<void>;
  /** Appuie sur place ; l'élément souligné prend un lavis */
  press: (highlight?: string) => void;
  /** Suit un geste image par image : `image` reçoit l'avancée adoucie (0 à 1) et rend le point de l'écran où se tenir */
  follow: (ms: number, imageAt: (p: number) => Point) => Promise<void>;
  /** S'écarte un peu en regardant la cible */
  stroll: (gazeTarget: string) => void;
  hop: () => void;
};
type Scene = (a: Actor) => Promise<void>;
const roles = new Map<HTMLElement, { play: Scene; onStage: (oui: boolean) => void }>();

/** Confie une scène à la mascotte, rejouée en boucle tant que `ref` est la section à l'écran. Rend vrai pendant la démonstration. */
export function useScene(ref: RefObject<HTMLElement | null>, scene: Scene) {
  const [demo, setDemo] = useState(false);
  const latestScene = useRef(scene);
  useEffect(() => {
    latestScene.current = scene;
  });
  useEffect(() => {
    const el = ref.current!;
    roles.set(el, { play: (a) => latestScene.current(a), onStage: setDemo });
    return () => {
      roles.delete(el);
    };
  }, [ref]);
  return demo;
}

// Les textes `.leve` montent de derrière un cache, les blocs `.entre` en fondu, quand leur haut passe 88 % de la hauteur d'écran.
// Sans script, ils restent visibles.
function revealTexts(page: HTMLElement) {
  const texts = page.querySelectorAll<HTMLElement>(".leve, .entre, .ruban");
  for (const t of texts)
    if (t.getBoundingClientRect().top < innerHeight * 0.88) t.classList.add("vu");
  page.dataset.pret = "";
  const observer = new IntersectionObserver(
    (entrees) => {
      for (const e of entrees)
        if (e.isIntersecting) {
          e.target.classList.add("vu");
          observer.unobserve(e.target);
        }
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  for (const t of texts) observer.observe(t);
  return () => observer.disconnect();
}

export function MascotDirector() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current!,
      page = el.parentElement!;
    const m = animateMascot(el, { pace: PACE, entryEdge: "droite" });
    const wash = getComputedStyle(page).getPropertyValue("--accent-wash").trim() || "transparent";
    let premiere = true;
    let active: HTMLElement | null = null;
    let inProgress: AbortController | null = null;
    let startTimer = 0,
      resumeTimer = 0;

    const actor = (scene: HTMLElement, signal: AbortSignal): Actor => {
      const point = (target: Target, [fx, fy]: Point = [0.5, 0.5]): Point => {
        if (typeof target === "function") return target();
        const r = scene.querySelector(target)!.getBoundingClientRect();
        return [r.left + r.width * fx, r.top + r.height * fy];
      };
      const cachee = () => {
        const r = scene.getBoundingClientRect();
        return document.hidden || r.bottom < 0 || r.top > innerHeight;
      };
      return {
        wait: (ms) => wait(ms, signal),
        async goTo(target, place) {
          while (cachee()) await wait(500, signal);
          await m.goTo(() => point(target, place), signal);
        },
        press(highlight) {
          m.press();
          if (highlight)
            scene.querySelector(highlight)?.animate([{ backgroundColor: wash, offset: 0 }], {
              duration: 1600,
              easing: "ease-out",
            });
        },
        follow: (ms, imageAt) => m.follow(ms, imageAt, signal),
        stroll: (gazeTarget) => m.stroll(point(gazeTarget)),
        hop: m.hop,
      };
    };

    const launch = (scene: HTMLElement) => {
      const role = roles.get(scene);
      if (!role) return;
      clearTimeout(resumeTimer);
      inProgress?.abort();
      role.onStage(true);
      el.classList.toggle("sur-encre", !!scene.closest(".bande"));
      inProgress = play(async (signal) => {
        signal.addEventListener("abort", () => role.onStage(false));
        const a = actor(scene, signal);
        if (premiere && scene.closest(".accueil-hero")) await a.wait(START_DELAY_MS);
        premiere = false;
        for (;;) await role.play(a);
      });
    };

    // La section active est celle qui croise le milieu de l'écran, ou la plus proche
    const select = () => {
      const row = innerHeight * 0.55;
      let best: HTMLElement | null = null,
        difference = Infinity;
      for (const s of roles.keys()) {
        const r = s.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const d = Math.max(r.top - row, row - r.bottom, 0);
        if (d < difference) {
          best = s;
          difference = d;
        }
      }
      if (!best || best === active) return;
      const scene = (active = best);
      inProgress?.abort();
      clearTimeout(startTimer);
      // Le temps qu'un défilement rapide passe son chemin
      startTimer = window.setTimeout(() => launch(scene), 180);
    };

    // Seul un vrai contact avec une commande arrête la démonstration ; survoler la page ne compte pas
    const contact = (e: Event) => {
      const target = e.target as Element;
      if (!active?.contains(target) || !target.closest("button, input, a")) return;
      inProgress?.abort();
      clearTimeout(startTimer);
      clearTimeout(resumeTimer);
      m.exit();
      resumeTimer = window.setTimeout(() => {
        if (active) launch(active);
      }, RESUME_DELAY_MS);
    };

    const stopRevealing = revealTexts(page);
    // Les sections s'inscrivent dans leurs propres effets, juste après celui-ci
    const premier = requestAnimationFrame(select);
    window.addEventListener("scroll", select, { passive: true });
    window.addEventListener("resize", select);
    page.addEventListener("pointerdown", contact, { passive: true });
    page.addEventListener("keydown", contact);
    return () => {
      stopRevealing();
      cancelAnimationFrame(premier);
      inProgress?.abort();
      m.stop();
      clearTimeout(startTimer);
      clearTimeout(resumeTimer);
      window.removeEventListener("scroll", select);
      window.removeEventListener("resize", select);
      page.removeEventListener("pointerdown", contact);
      page.removeEventListener("keydown", contact);
    };
  }, []);
  return (
    <span className="mascotte volante" ref={ref} aria-hidden>
      <MascotBody />
    </span>
  );
}
