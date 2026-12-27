// La mascotte : ses déplacements, ses gestes, son regard. Son comportement est le même partout ;
// chaque page l'anime sur son élément, choisit son allure et lui dit où aller. Rien ici ne connaît une page.
// Son dessin est dans components/mascotte.tsx (Corps) et app/mascotte.css.

/** Un point de l'écran : là où se tient le centre de la mascotte */
export type Point = [x: number, y: number];
// Relu au départ : la page a pu défiler pendant qu'elle regardait
type Target = () => Point;

const SIZE = 30;
const GAZE_MS = 300; // elle regarde où elle va avant de partir
const ATTENTION_MS = 1700; // puis reste sur ce qu'elle vient de faire avant de suivre la souris
const EXIT_MARGIN = 60; // px au-delà du bord de l'écran

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const doux = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);

/** Durée d'un trajet : `allure` est le temps mis pour 400 px ; les plus courts et les plus longs s'en écartent peu */
export const travelDuration = (distance: number, pace: number) =>
  pace * clamp(0.63 + distance / 1080, 0.85, 1.7);

/** Pause qu'un arrêt interrompt */
export const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((ok, non) => {
    if (signal.aborted) return non(signal.reason);
    const stop = () => {
      clearTimeout(t);
      non(signal.reason);
    };
    const t = setTimeout(() => {
      signal.removeEventListener("abort", stop);
      ok();
    }, ms);
    signal.addEventListener("abort", stop, { once: true });
  });

/** Joue une suite de gestes ; `abort()` sur le retour l'arrête là où elle en est */
export function play(steps: (signal: AbortSignal) => Promise<void>) {
  const controller = new AbortController();
  steps(controller.signal).catch((e) => {
    if (!controller.signal.aborted) throw e;
  });
  return controller;
}

// Partagés par toutes les pages : la dernière souris vue, et la place que la mascotte précédente vient de quitter
let pointer: Point | null = null;
let lastExit: { place: Point; at: number } | null = null;

export type Mascot = ReturnType<typeof animateMascot>;

/**
 * Donne vie à l'élément. `allure` : durée d'un trajet de 400 px, en ms, à régler page par page (plus grand : plus calme).
 * `entree` : le bord par lequel elle arrive la première fois.
 */
export function animateMascot(
  el: HTMLElement,
  { pace, entryEdge = "gauche" }: { pace: number; entryEdge?: "gauche" | "droite" },
) {
  const eyes = el.querySelector<HTMLElement>(".yeux")!,
    bout = el.querySelector(".bout")!,
    ripple = el.querySelector(".onde")!;
  // « Réduire les animations » : elle se pose sans trajet et ne suit pas la souris
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let dehors = true,
    aDroite = entryEdge === "droite",
    idle = false;
  let veille: ReturnType<typeof setTimeout>;

  const stepId = (): Point => {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  // Sa place sans déplacement : elle vit dans la page et défile avec elle
  const origin = (): Point => {
    const r = (el.offsetParent ?? document.body).getBoundingClientRect();
    return [r.left + el.offsetLeft + SIZE / 2, r.top + el.offsetTop + SIZE / 2];
  };
  // Deux courbes différentes en x et en y : le trajet s'arrondit, et finit sur sa lancée
  const moveTo = ([x, y]: Point, ms = 0) => {
    const [ox, oy] = origin();
    el.style.transition = ms
      ? `transform ${ms}ms cubic-bezier(0.45, 0, 0.2, 1), translate ${ms}ms cubic-bezier(0.25, 0.1, 0.1, 1)`
      : "none";
    el.style.transform = `translateX(${x - ox}px)`;
    el.style.translate = `0 ${y - oy}px`;
  };

  const lookAt = ([x, y]: Point) => {
    const [x0, y0] = stepId(),
      dx = x - x0,
      dy = y - y0,
      n = Math.max(SIZE, Math.hypot(dx, dy));
    eyes.style.translate = `${(dx / n) * 3}px ${(dy / n) * 3}px`;
  };
  const followPointer = () => {
    if (idle && pointer) lookAt(pointer);
  };
  const onPointerMove = (e: PointerEvent) => {
    pointer = [e.clientX, e.clientY];
    followPointer();
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("scroll", followPointer, { passive: true });

  // Pendant un geste, elle ignore la souris ; au repos, elle finit par la chercher, même immobile
  const focusOnTask = () => {
    idle = false;
    clearTimeout(veille);
  };
  const rest = () => {
    focusOnTask();
    if (!calme)
      veille = setTimeout(() => {
        idle = true;
        followPointer();
      }, ATTENTION_MS);
  };

  // Où elle est quand un trajet commence : au bord de l'écran si on ne la voyait pas. Rend vrai si on la voyait.
  const placer = ([, y]: Point) => {
    const [x0, y0] = stepId();
    if (dehors) {
      dehors = false;
      const relais = lastExit && performance.now() - lastExit.at < 300 ? lastExit.place : null;
      moveTo(
        relais ?? [
          aDroite ? document.documentElement.clientWidth + EXIT_MARGIN : -EXIT_MARGIN,
          y - 70,
        ],
      );
      stepId(); // fige la place de départ avant la transition
      return !!relais;
    }
    const edge = clamp(y0, -SIZE, innerHeight + SIZE);
    if (edge === y0 || y < 0 || y > innerHeight) return true;
    moveTo([x0, edge]);
    stepId();
    return false;
  };

  return {
    stepId,
    /** Sa place dans la mise en page, pour celle qui se tient dans le texte */
    origin,
    isOffstage: () => dehors,

    /** Regarde la cible, puis y va d'un trait courbe ; une allure propre à ce trajet peut remplacer celle de la page */
    async goTo(target: Target, signal: AbortSignal, travelPace = pace) {
      focusOnTask();
      if (calme) {
        dehors = false;
        return moveTo(target());
      }
      const visible = placer(target());
      lookAt(target());
      if (visible) await wait(GAZE_MS, signal);
      const but = target(),
        [x, y] = stepId(),
        ms = travelDuration(Math.hypot(but[0] - x, but[1] - y), travelPace);
      moveTo(but, ms);
      await wait(ms + 100, signal);
      rest();
    },
    /** Se cale sans trajet, quand la page bouge sous elle */
    cale: (place: Point) => moveTo(place),
    /** Appuie sur place */
    press() {
      if (calme) return;
      bout.animate(
        [{ transform: "scale(1)" }, { transform: "scale(0.72)" }, { transform: "scale(1)" }],
        { duration: 420, easing: "ease-out" },
      );
      ripple.animate(
        [
          { transform: "scale(0.6)", opacity: 0.7 },
          { transform: "scale(2.4)", opacity: 0 },
        ],
        { duration: 700, easing: "ease-out" },
      );
    },
    /** Suit un geste image par image : `image` reçoit l'avancée adoucie (0 à 1) et rend le point où se tenir */
    follow: (ms: number, imageAt: (p: number) => Point, signal: AbortSignal) =>
      new Promise<void>((ok, non) => {
        focusOnTask();
        const t0 = performance.now();
        const pas = (t: number) => {
          if (signal.aborted) return non(signal.reason);
          const p = clamp((t - t0) / ms, 0, 1);
          moveTo(imageAt(doux(p)));
          if (p < 1) return requestAnimationFrame(pas);
          rest();
          ok();
        };
        requestAnimationFrame(pas);
      }),
    /** Se relâche après un geste : s'écarte un peu en regardant le résultat */
    stroll(result: Point) {
      const [x, y] = stepId(),
        angle = (Math.random() * 150 - 30) * (Math.PI / 180),
        d = 28 + Math.random() * 32;
      moveTo([x + Math.cos(angle) * d, y + Math.sin(angle) * d], 1400);
      lookAt(result);
      rest();
    },
    /** Petit bond de satisfaction, sur place */
    hop() {
      bout.animate(
        [
          { transform: "none", easing: "ease-out" },
          { transform: "translateY(-16px)", easing: "ease-in" },
          { transform: "none" },
        ],
        { duration: 420 },
      );
    },
    /** S'en va par le bord le plus proche ; elle reviendra par là */
    exit() {
      focusOnTask();
      if (dehors) return;
      const [x, y] = stepId(),
        screenWidth = document.documentElement.clientWidth;
      aDroite = x > screenWidth / 2;
      const edge: Point = [aDroite ? screenWidth + EXIT_MARGIN : -EXIT_MARGIN, y - 40];
      lookAt(edge);
      moveTo(edge, pace);
      dehors = true;
    },
    stop() {
      focusOnTask();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", followPointer);
      if (!dehors && el.isConnected) lastExit = { place: stepId(), at: performance.now() };
    },
  };
}
