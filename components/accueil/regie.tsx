"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { Corps } from "@/components/mascotte";

// La régie de l'accueil : une seule mascotte pour toute la page. Elle va jouer la scène de la section à l'écran,
// s'en va par un bord dès que le visiteur touche une commande, et revient après 60 s sans contact.
// Avec « réduire les animations », rien ne démarre : chaque section reste dans son état final.
const DEBUT = 2500;
const REPRISE = 60_000;
const SORTIE = 60; // px au-delà du bord de la page

type Point = [x: number, y: number];
// Un élément de la scène, ou un point de l'écran
type Cible = string | (() => Point);

export type Acteur = {
  attends: (ms: number) => Promise<void>;
  /** Regarde la cible, puis y va ; `place` : où se poser dans l'élément (0 à 1, centre par défaut) */
  va: (cible: Cible, place?: Point, ms?: number) => Promise<void>;
  /** Appuie sur place ; l'élément souligné prend un lavis */
  appuie: (souligne?: string) => void;
  /** Suit un geste image par image : `image` reçoit l'avancée adoucie (0 à 1) et rend le point de l'écran où se tenir */
  glisse: (ms: number, image: (p: number) => Point) => Promise<void>;
  /** S'écarte un peu en regardant la cible, puis suit la souris des yeux */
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

const doux = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);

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
    const yeux = el.querySelector<HTMLElement>(".yeux")!, bout = el.querySelector(".bout")!, onde = el.querySelector(".onde")!;
    const lavis = getComputedStyle(page).getPropertyValue("--accent-wash").trim() || "transparent";
    let ici: Point = [Infinity, 0]; // la première entrée se fait par la droite
    let dehors = true, premiere = true, libre = false;
    let souris: Point | null = null;
    let active: HTMLElement | null = null;
    let fin = new AbortController();
    let depart = 0, reprise = 0;

    // Positions relatives à la page : la mascotte défile avec elle
    const dansPage = ([x, y]: Point): Point => {
      const p = page.getBoundingClientRect();
      return [x - p.left, y - p.top];
    };
    // Deux courbes différentes en x et en y : le trajet s'arrondit
    const poser = ([x, y]: Point, ms = 0) => {
      ici = [x, y];
      el.style.transition = ms ? `transform ${ms}ms cubic-bezier(0.45, 0, 0.2, 1), translate ${ms}ms cubic-bezier(0.25, 0.1, 0.1, 1)` : "none";
      el.style.transform = `translateX(${x}px)`;
      el.style.translate = `0 ${y}px`;
    };
    const regarder = ([x, y]: Point) => {
      const dx = x - ici[0], dy = y - ici[1], n = Math.hypot(dx, dy) || 1;
      yeux.style.translate = `${(dx / n) * 3}px ${(dy / n) * 3}px`;
    };
    const suivreSouris = () => { if (libre && souris) regarder(dansPage(souris)); };
    const sauter = (h: number, duration: number) =>
      bout.animate([{ transform: "none", easing: "ease-out" }, { transform: `translateY(${-h}px)`, easing: "ease-in" }, { transform: "none" }], { duration });

    // Avant un trajet : hors de la page, elle entre par un bord ; restée loin dans le défilement, elle repart du bord de l'écran
    const placer = (cible: Point) => {
      const largeur = page.clientWidth, r = el.getBoundingClientRect();
      if (dehors) poser([ici[0] > largeur / 2 ? largeur + SORTIE : -SORTIE, cible[1] - 70]);
      else if (r.bottom < 0) poser([ici[0], dansPage([0, -30])[1]]);
      else if (r.top > innerHeight) poser([ici[0], dansPage([0, innerHeight + 30])[1]]);
      dehors = false;
      return el.getBoundingClientRect(); // fige la place de départ avant la transition
    };

    const acteur = (scene: HTMLElement, signal: AbortSignal): Acteur => {
      const attends = (ms: number) => new Promise<void>((ok, non) => {
        if (signal.aborted) return non(signal.reason);
        const stop = () => { clearTimeout(t); non(signal.reason); };
        const t = setTimeout(() => { signal.removeEventListener("abort", stop); ok(); }, ms);
        signal.addEventListener("abort", stop, { once: true });
      });
      const point = (cible: Cible, [fx, fy]: Point = [0.5, 0.5]): Point => {
        if (typeof cible === "function") return dansPage(cible());
        const r = scene.querySelector(cible)!.getBoundingClientRect();
        return dansPage([r.left + r.width * fx, r.top + r.height * fy]);
      };
      const cachee = () => {
        const r = scene.getBoundingClientRect();
        return document.hidden || r.bottom < 0 || r.top > innerHeight;
      };
      return {
        attends,
        async va(cible, place, ms) {
          while (cachee()) await attends(500);
          libre = false;
          const entre = dehors;
          const r = placer(point(cible, place));
          regarder(point(cible, place));
          if (!entre && !ms) await attends(300);
          const but = point(cible, place);
          const de = dansPage([r.left + r.width / 2, r.top + r.height / 2]);
          const duree = ms ?? Math.min(1500, Math.max(750, 550 + Math.hypot(but[0] - de[0], but[1] - de[1]) * 0.8));
          poser(but, duree);
          await attends(duree + 100);
        },
        appuie(souligne) {
          bout.animate([{ transform: "scale(1)" }, { transform: "scale(0.72)" }, { transform: "scale(1)" }], { duration: 420, easing: "ease-out" });
          onde.animate([{ transform: "scale(0.6)", opacity: 0.7 }, { transform: "scale(2.4)", opacity: 0 }], { duration: 700, easing: "ease-out" });
          if (souligne) scene.querySelector(souligne)?.animate([{ backgroundColor: lavis, offset: 0 }], { duration: 1600, easing: "ease-out" });
        },
        glisse: (ms, image) => new Promise((ok, non) => {
          const t0 = performance.now();
          const pas = (t: number) => {
            if (signal.aborted) return non(signal.reason);
            const p = Math.min(1, Math.max(0, (t - t0) / ms));
            poser(dansPage(image(doux(p))));
            if (p < 1) requestAnimationFrame(pas);
            else ok();
          };
          requestAnimationFrame(pas);
        }),
        flane(regard) {
          const angle = (Math.random() * 150 - 30) * (Math.PI / 180), d = 28 + Math.random() * 32;
          poser([ici[0] + Math.cos(angle) * d, ici[1] + Math.sin(angle) * d], 1400);
          regarder(point(regard));
          attends(1700).then(() => { libre = true; suivreSouris(); }, () => {});
        },
        saute: () => { sauter(16, 420); },
      };
    };

    const lancer = (scene: HTMLElement) => {
      const role = roles.get(scene);
      if (!role) return;
      clearTimeout(reprise);
      fin.abort();
      fin = new AbortController();
      const { signal } = fin, a = acteur(scene, signal);
      signal.addEventListener("abort", () => { libre = false; role.enScene(false); });
      role.enScene(true);
      el.classList.toggle("sur-encre", !!scene.closest(".bande"));
      (async () => {
        if (premiere && scene.closest(".accueil-hero")) await a.attends(DEBUT);
        premiere = false;
        for (;;) await role.jouer(a);
      })().catch((e) => { if (!signal.aborted) throw e; });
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
      fin.abort();
      clearTimeout(depart);
      // Le temps qu'un défilement rapide passe son chemin
      depart = window.setTimeout(() => lancer(scene), 180);
    };

    // Seul un vrai contact avec une commande arrête la démonstration ; survoler la page ne compte pas
    const contact = (e: Event) => {
      const cible = e.target as Element;
      if (!active?.contains(cible) || !cible.closest("button, input, a")) return;
      fin.abort();
      clearTimeout(depart);
      clearTimeout(reprise);
      if (!dehors) {
        const bord: Point = [ici[0] < page.clientWidth / 2 ? -SORTIE : page.clientWidth + SORTIE, ici[1] - 40];
        regarder(bord);
        poser(bord, 750);
        dehors = true;
      }
      reprise = window.setTimeout(() => { if (active) lancer(active); }, REPRISE);
    };
    const bouge = (e: PointerEvent) => { souris = [e.clientX, e.clientY]; suivreSouris(); };

    const baisser = leverLesTextes(page);
    // Les sections s'inscrivent dans leurs propres effets, juste après celui-ci
    const premier = requestAnimationFrame(choisir);
    window.addEventListener("scroll", choisir, { passive: true });
    window.addEventListener("resize", choisir);
    window.addEventListener("pointermove", bouge, { passive: true });
    page.addEventListener("pointerdown", contact, { passive: true });
    page.addEventListener("keydown", contact);
    return () => {
      baisser();
      cancelAnimationFrame(premier);
      fin.abort();
      clearTimeout(depart);
      clearTimeout(reprise);
      window.removeEventListener("scroll", choisir);
      window.removeEventListener("resize", choisir);
      window.removeEventListener("pointermove", bouge);
      page.removeEventListener("pointerdown", contact);
      page.removeEventListener("keydown", contact);
    };
  }, []);
  return <span className="mascotte main-demo" ref={ref} aria-hidden><Corps /></span>;
}
