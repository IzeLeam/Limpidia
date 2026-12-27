// La mascotte : ses déplacements, ses gestes, son regard. Son comportement est le même partout ;
// chaque page l'anime sur son élément, choisit son allure et lui dit où aller. Rien ici ne connaît une page.
// Son dessin est dans components/mascotte.tsx (Corps) et app/mascotte.css.

/** Un point de l'écran : là où se tient le centre de la mascotte */
export type Point = [x: number, y: number];
// Relu au départ : la page a pu défiler pendant qu'elle regardait
type Cible = () => Point;

const TAILLE = 30;
const REGARD = 300; // elle regarde où elle va avant de partir
const ATTENTION = 1700; // puis reste sur ce qu'elle vient de faire avant de suivre la souris
const SORTIE = 60; // px au-delà du bord de l'écran

const borner = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const doux = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);

/** Durée d'un trajet : `allure` est le temps mis pour 400 px ; les plus courts et les plus longs s'en écartent peu */
export const dureeTrajet = (distance: number, allure: number) => allure * borner(0.63 + distance / 1080, 0.85, 1.7);

/** Pause qu'un arrêt interrompt */
export const attends = (ms: number, signal: AbortSignal) => new Promise<void>((ok, non) => {
  if (signal.aborted) return non(signal.reason);
  const stop = () => { clearTimeout(t); non(signal.reason); };
  const t = setTimeout(() => { signal.removeEventListener("abort", stop); ok(); }, ms);
  signal.addEventListener("abort", stop, { once: true });
});

/** Joue une suite de gestes ; `abort()` sur le retour l'arrête là où elle en est */
export function jouer(suite: (signal: AbortSignal) => Promise<void>) {
  const fin = new AbortController();
  suite(fin.signal).catch((e) => { if (!fin.signal.aborted) throw e; });
  return fin;
}

// Partagés par toutes les pages : la dernière souris vue, et la place que la mascotte précédente vient de quitter
let souris: Point | null = null;
let quittee: { place: Point; quand: number } | null = null;

export type Mascotte = ReturnType<typeof animer>;

/**
 * Donne vie à l'élément. `allure` : durée d'un trajet de 400 px, en ms, à régler page par page (plus grand : plus calme).
 * `entree` : le bord par lequel elle arrive la première fois.
 */
export function animer(el: HTMLElement, { allure, entree = "gauche" }: { allure: number; entree?: "gauche" | "droite" }) {
  const yeux = el.querySelector<HTMLElement>(".yeux")!, bout = el.querySelector(".bout")!, onde = el.querySelector(".onde")!;
  // « Réduire les animations » : elle se pose sans trajet et ne suit pas la souris
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let dehors = true, aDroite = entree === "droite", libre = false;
  let veille: ReturnType<typeof setTimeout>;

  const ici = (): Point => {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  // Sa place sans déplacement : elle vit dans la page et défile avec elle
  const origine = (): Point => {
    const r = (el.offsetParent ?? document.body).getBoundingClientRect();
    return [r.left + el.offsetLeft + TAILLE / 2, r.top + el.offsetTop + TAILLE / 2];
  };
  // Deux courbes différentes en x et en y : le trajet s'arrondit, et finit sur sa lancée
  const poser = ([x, y]: Point, ms = 0) => {
    const [ox, oy] = origine();
    el.style.transition = ms ? `transform ${ms}ms cubic-bezier(0.45, 0, 0.2, 1), translate ${ms}ms cubic-bezier(0.25, 0.1, 0.1, 1)` : "none";
    el.style.transform = `translateX(${x - ox}px)`;
    el.style.translate = `0 ${y - oy}px`;
  };

  const regarder = ([x, y]: Point) => {
    const [x0, y0] = ici(), dx = x - x0, dy = y - y0, n = Math.max(TAILLE, Math.hypot(dx, dy));
    yeux.style.translate = `${(dx / n) * 3}px ${(dy / n) * 3}px`;
  };
  const suivreSouris = () => { if (libre && souris) regarder(souris); };
  const bouge = (e: PointerEvent) => { souris = [e.clientX, e.clientY]; suivreSouris(); };
  window.addEventListener("pointermove", bouge, { passive: true });
  window.addEventListener("scroll", suivreSouris, { passive: true });

  // Pendant un geste, elle ignore la souris ; au repos, elle finit par la chercher, même immobile
  const seConcentrer = () => { libre = false; clearTimeout(veille); };
  const seReposer = () => {
    seConcentrer();
    if (!calme) veille = setTimeout(() => { libre = true; suivreSouris(); }, ATTENTION);
  };

  // Où elle est quand un trajet commence : au bord de l'écran si on ne la voyait pas. Rend vrai si on la voyait.
  const placer = ([, y]: Point) => {
    const [x0, y0] = ici();
    if (dehors) {
      dehors = false;
      const relais = quittee && performance.now() - quittee.quand < 300 ? quittee.place : null;
      poser(relais ?? [aDroite ? document.documentElement.clientWidth + SORTIE : -SORTIE, y - 70]);
      ici(); // fige la place de départ avant la transition
      return !!relais;
    }
    const bord = borner(y0, -TAILLE, innerHeight + TAILLE);
    if (bord === y0 || y < 0 || y > innerHeight) return true;
    poser([x0, bord]);
    ici();
    return false;
  };

  return {
    ici,
    /** Sa place dans la mise en page, pour celle qui se tient dans le texte */
    origine,
    estDehors: () => dehors,

    /** Regarde la cible, puis y va d'un trait courbe ; une allure propre à ce trajet peut remplacer celle de la page */
    async va(cible: Cible, signal: AbortSignal, rythme = allure) {
      seConcentrer();
      if (calme) { dehors = false; return poser(cible()); }
      const visible = placer(cible());
      regarder(cible());
      if (visible) await attends(REGARD, signal);
      const but = cible(), [x, y] = ici(), ms = dureeTrajet(Math.hypot(but[0] - x, but[1] - y), rythme);
      poser(but, ms);
      await attends(ms + 100, signal);
      seReposer();
    },
    /** Se cale sans trajet, quand la page bouge sous elle */
    cale: (place: Point) => poser(place),
    /** Appuie sur place */
    appuie() {
      if (calme) return;
      bout.animate([{ transform: "scale(1)" }, { transform: "scale(0.72)" }, { transform: "scale(1)" }], { duration: 420, easing: "ease-out" });
      onde.animate([{ transform: "scale(0.6)", opacity: 0.7 }, { transform: "scale(2.4)", opacity: 0 }], { duration: 700, easing: "ease-out" });
    },
    /** Suit un geste image par image : `image` reçoit l'avancée adoucie (0 à 1) et rend le point où se tenir */
    glisse: (ms: number, image: (p: number) => Point, signal: AbortSignal) => new Promise<void>((ok, non) => {
      seConcentrer();
      const t0 = performance.now();
      const pas = (t: number) => {
        if (signal.aborted) return non(signal.reason);
        const p = borner((t - t0) / ms, 0, 1);
        poser(image(doux(p)));
        if (p < 1) return requestAnimationFrame(pas);
        seReposer();
        ok();
      };
      requestAnimationFrame(pas);
    }),
    /** Se relâche après un geste : s'écarte un peu en regardant le résultat */
    flane(resultat: Point) {
      const [x, y] = ici(), angle = (Math.random() * 150 - 30) * (Math.PI / 180), d = 28 + Math.random() * 32;
      poser([x + Math.cos(angle) * d, y + Math.sin(angle) * d], 1400);
      regarder(resultat);
      seReposer();
    },
    /** Petit bond de satisfaction, sur place */
    saute() {
      bout.animate([{ transform: "none", easing: "ease-out" }, { transform: "translateY(-16px)", easing: "ease-in" }, { transform: "none" }], { duration: 420 });
    },
    /** S'en va par le bord le plus proche ; elle reviendra par là */
    sors() {
      seConcentrer();
      if (dehors) return;
      const [x, y] = ici(), largeur = document.documentElement.clientWidth;
      aDroite = x > largeur / 2;
      const bord: Point = [aDroite ? largeur + SORTIE : -SORTIE, y - 40];
      regarder(bord);
      poser(bord, allure);
      dehors = true;
    },
    arrete() {
      seConcentrer();
      window.removeEventListener("pointermove", bouge);
      window.removeEventListener("scroll", suivreSouris);
      if (!dehors && el.isConnected) quittee = { place: ici(), quand: performance.now() };
    },
  };
}
