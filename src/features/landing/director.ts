import { animateMascot, type Mascot } from "@/features/mascot/animate-mascot";
import { play, wait, type Point } from "@/features/mascot/motion";

import { roles, type Actor, type Target } from "./scene";

const PACE = 900;
const SETTLE_MS = 180; // lets a quick scroll go past a section
const RESUME_DELAY_MS = 60_000;

const isOutOfSight = (rect: DOMRect) => rect.bottom < 0 || rect.top > innerHeight;

function createActor(
  mascot: Mascot,
  stage: HTMLElement,
  signal: AbortSignal,
  washColor: string,
): Actor {
  const pointOf = (target: Target, [spotX, spotY]: Point = [0.5, 0.5]): Point => {
    if (typeof target === "function") return target();
    const element = stage.querySelector(target);
    if (!element) throw new Error(`Nothing matches ${target} in the scene`);
    const rect = element.getBoundingClientRect();
    return [rect.left + rect.width * spotX, rect.top + rect.height * spotY];
  };
  return {
    wait: (ms) => wait(ms, signal),
    async goTo(target, spot) {
      while (document.hidden || isOutOfSight(stage.getBoundingClientRect())) {
        await wait(500, signal);
      }
      await mascot.goTo(() => pointOf(target, spot), signal);
    },
    press(highlight) {
      mascot.press();
      if (!highlight) return;
      stage.querySelector(highlight)?.animate([{ backgroundColor: washColor, offset: 0 }], {
        duration: 1600,
        easing: "ease-out",
      });
    },
    follow: (durationMs, placeAt) => mascot.follow(durationMs, placeAt, signal),
    stroll: (gazeTarget) => mascot.stroll(pointOf(gazeTarget)),
    hop: mascot.hop,
  };
}

/** The scene that crosses the middle of the screen, or the closest to it. */
function findStageOnScreen() {
  const middle = innerHeight * 0.55;
  let closest: HTMLElement | null = null;
  let shortestDistance = Infinity;
  for (const stage of roles.keys()) {
    const rect = stage.getBoundingClientRect();
    if (isOutOfSight(rect)) continue;
    const distance = Math.max(rect.top - middle, middle - rect.bottom, 0);
    if (distance < shortestDistance) {
      closest = stage;
      shortestDistance = distance;
    }
  }
  return closest;
}

/**
 * One mascot for the whole page. It plays the scene of the section on screen, leaves as soon as the visitor touches
 * a control, and comes back after a minute without contact. Returns the function that stops everything.
 */
export function directMascot(page: HTMLElement, mascotElement: HTMLElement) {
  const mascot = animateMascot(mascotElement, { pace: PACE, entrySide: "right" });
  const washColor =
    getComputedStyle(page).getPropertyValue("--accent-wash").trim() || "transparent";
  let isFirstScene = true;
  let currentStage: HTMLElement | null = null;
  let currentRun: AbortController | null = null;
  let startTimer = 0;
  let resumeTimer = 0;

  const perform = (stage: HTMLElement) => {
    const role = roles.get(stage);
    if (!role) return;
    clearTimeout(resumeTimer);
    currentRun?.abort();
    role.setPlaying(true);
    mascotElement.toggleAttribute("data-on-ink", role.onInk ?? false);
    currentRun = play(async (signal) => {
      signal.addEventListener("abort", () => role.setPlaying(false));
      const actor = createActor(mascot, stage, signal, washColor);
      if (isFirstScene && role.openingDelayMs) await actor.wait(role.openingDelayMs);
      isFirstScene = false;
      for (;;) await role.play(actor);
    });
  };

  const followScroll = () => {
    const stage = findStageOnScreen();
    if (!stage || stage === currentStage) return;
    currentStage = stage;
    currentRun?.abort();
    clearTimeout(startTimer);
    startTimer = window.setTimeout(() => perform(stage), SETTLE_MS);
  };

  // Only a real contact with a control stops the demonstration: hovering over the page does not
  const yieldToVisitor = ({ target }: Event) => {
    if (!(target instanceof Element) || !currentStage?.contains(target)) return;
    if (!target.closest("button, input, a")) return;
    currentRun?.abort();
    clearTimeout(startTimer);
    clearTimeout(resumeTimer);
    mascot.exit();
    resumeTimer = window.setTimeout(() => {
      if (currentStage) perform(currentStage);
    }, RESUME_DELAY_MS);
  };

  const firstFrame = requestAnimationFrame(followScroll);
  window.addEventListener("scroll", followScroll, { passive: true });
  window.addEventListener("resize", followScroll);
  page.addEventListener("pointerdown", yieldToVisitor, { passive: true });
  page.addEventListener("keydown", yieldToVisitor);

  return () => {
    cancelAnimationFrame(firstFrame);
    currentRun?.abort();
    mascot.stop();
    clearTimeout(startTimer);
    clearTimeout(resumeTimer);
    window.removeEventListener("scroll", followScroll);
    window.removeEventListener("resize", followScroll);
    page.removeEventListener("pointerdown", yieldToVisitor);
    page.removeEventListener("keydown", yieldToVisitor);
  };
}
