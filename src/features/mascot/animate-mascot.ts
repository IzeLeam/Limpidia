import { prefersReducedMotion } from "@/lib/prefers-reduced-motion";

import { createGaze } from "./gaze";
import { clamp, easeInOut, travelDuration, wait, type Point } from "./motion";
import { createPlacement, MASCOT_SIZE } from "./placement";

const GAZE_MS = 300; // it looks where it is going before it leaves
const EXIT_MARGIN = 60; // px beyond the edge of the screen
const STROLL_MS = 1400;
const HANDOVER_MS = 300;

// Where the mascot of the previous screen has just left from: the next one takes over from there
let lastExit: { place: Point; at: number } | null = null;

type Side = "left" | "right";
export type Mascot = ReturnType<typeof animateMascot>;

function findPart(mascot: HTMLElement, name: "body" | "eyes" | "ripple") {
  const part = mascot.querySelector<HTMLElement>(`[data-mascot-part="${name}"]`);
  if (!part) throw new Error(`The mascot has no ${name}`);
  return part;
}

const pointBeyond = (side: Side, y: number): Point => [
  side === "right" ? document.documentElement.clientWidth + EXIT_MARGIN : -EXIT_MARGIN,
  y,
];

/**
 * Brings the element to life: trips, gestures and gaze. It behaves the same everywhere and knows nothing of the page.
 * `pace`: time for a 400 px trip, in ms (greater is calmer). `entrySide`: where it comes from the first time.
 * With reduced motion, it lands without a trip and does not follow the pointer.
 */
export function animateMascot(
  element: HTMLElement,
  { pace, entrySide = "left" }: { pace: number; entrySide?: Side },
) {
  const body = findPart(element, "body");
  const ripple = findPart(element, "ripple");
  const reducedMotion = prefersReducedMotion();
  const { position, origin, moveTo, jumpTo } = createPlacement(element);
  const gaze = createGaze(findPart(element, "eyes"), position, !reducedMotion);
  let offstage = true;
  let nearestSide = entrySide;

  /** Sets the start of a trip: the edge of the screen when it was out of sight. Returns whether it was in sight. */
  const prepareTrip = ([, targetY]: Point) => {
    if (offstage) {
      offstage = false;
      const handover =
        lastExit && performance.now() - lastExit.at < HANDOVER_MS ? lastExit.place : null;
      jumpTo(handover ?? pointBeyond(nearestSide, targetY - 70));
      return handover !== null;
    }
    const [x, y] = position();
    const edge = clamp(y, -MASCOT_SIZE, innerHeight + MASCOT_SIZE);
    if (edge === y || targetY < 0 || targetY > innerHeight) return true;
    jumpTo([x, edge]);
    return false;
  };

  return {
    position,
    origin,
    isOffstage: () => offstage,

    /** Looks at the target, then goes there. The target is read again on departure: the page may have scrolled meanwhile. */
    async goTo(target: () => Point, signal: AbortSignal, tripPace = pace) {
      gaze.focus();
      if (reducedMotion) {
        offstage = false;
        return moveTo(target());
      }
      const wasInSight = prepareTrip(target());
      gaze.lookAt(target());
      if (wasInSight) await wait(GAZE_MS, signal);
      const [targetX, targetY] = target();
      const [x, y] = position();
      const duration = travelDuration(Math.hypot(targetX - x, targetY - y), tripPace);
      moveTo([targetX, targetY], duration);
      await wait(duration + 100, signal);
      gaze.rest();
    },

    /** Stays on its target, without a trip, when the page moves under it. */
    snapTo: (place: Point) => moveTo(place),

    press() {
      if (reducedMotion) return;
      body.animate(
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

    /** Follows a gesture frame by frame: `placeAt` receives the eased progress (0 to 1) and returns where to stand. */
    follow: (durationMs: number, placeAt: (progress: number) => Point, signal: AbortSignal) =>
      new Promise<void>((resolve, reject) => {
        gaze.focus();
        const start = performance.now();
        const step = (now: number) => {
          if (signal.aborted) return reject(signal.reason);
          const progress = clamp((now - start) / durationMs, 0, 1);
          moveTo(placeAt(easeInOut(progress)));
          if (progress < 1) return requestAnimationFrame(step);
          gaze.rest();
          resolve();
        };
        requestAnimationFrame(step);
      }),

    /** Relaxes after a gesture: moves aside a little, eyes on the result. */
    stroll(result: Point) {
      const [x, y] = position();
      const angle = (Math.random() * 150 - 30) * (Math.PI / 180);
      const distance = 28 + Math.random() * 32;
      moveTo([x + Math.cos(angle) * distance, y + Math.sin(angle) * distance], STROLL_MS);
      gaze.lookAt(result);
      gaze.rest();
    },

    /** A small hop of satisfaction. */
    hop() {
      body.animate(
        [
          { transform: "none", easing: "ease-out" },
          { transform: "translateY(-16px)", easing: "ease-in" },
          { transform: "none" },
        ],
        { duration: 420 },
      );
    },

    /** Leaves by the nearest side; it will come back from there. */
    exit() {
      gaze.focus();
      if (offstage) return;
      const [x, y] = position();
      nearestSide = x > document.documentElement.clientWidth / 2 ? "right" : "left";
      const outside = pointBeyond(nearestSide, y - 40);
      gaze.lookAt(outside);
      moveTo(outside, pace);
      offstage = true;
    },

    stop() {
      gaze.stop();
      if (!offstage && element.isConnected) {
        lastExit = { place: position(), at: performance.now() };
      }
    },
  };
}
