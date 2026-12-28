import { prefersReducedMotion } from "@/lib/prefers-reduced-motion";

import type { Mascot } from "./animate-mascot";
import { play, wait, type Point } from "./motion";

const HURRIED_PACE = 700;

/**
 * Where it can rest in the tax form without hiding anything: the blank to the right of a section title,
 * and the gutter before the statement.
 */
function findPerches(host: HTMLElement): Point[] {
  const perches: Point[] = [];
  for (const summary of host.querySelectorAll("summary")) {
    const rect = summary.getBoundingClientRect();
    if (!rect.height) continue; // inside a closed section
    const text = document.createRange();
    text.selectNodeContents(summary);
    const start = text.getBoundingClientRect().right + 35;
    const end = rect.right - 45;
    if (end <= start) continue;
    for (let i = 0; i < 2; i++) {
      perches.push([start + Math.random() * (end - start), rect.y + rect.height / 2]);
    }
  }
  const form = host.getBoundingClientRect();
  const statement = host.parentElement?.nextElementSibling?.getBoundingClientRect();
  if (statement && statement.left - form.right > 36) {
    for (let y = form.top + 55; y < form.bottom - 15; y += 300) {
      perches.push([(form.right + statement.left) / 2, y + Math.random() * 200]);
    }
  }
  return perches;
}

/** A perch on the screen for its entrance, then one close by but not the one it stands on. */
function isWithinReach(mascot: Mascot, [perchX, perchY]: Point) {
  if (mascot.isOffstage()) return perchY > 75 && perchY < innerHeight - 75;
  const [x, y] = mascot.position();
  const climb = Math.abs(perchY - y);
  return climb < 420 && climb + Math.abs(perchX - x) > 60;
}

/** Goes from perch to perch until the returned function is called. */
export function wander(mascot: Mascot, host: HTMLElement) {
  const walk = play(async (signal) => {
    await wait(mascot.isOffstage() ? 700 : 1200, signal);
    for (;;) {
      const before = host.getBoundingClientRect();
      const perches = findPerches(host).filter((perch) => isWithinReach(mascot, perch));
      const perch = perches.at(Math.floor(Math.random() * perches.length));
      if (perch) {
        await mascot.goTo(() => {
          const now = host.getBoundingClientRect();
          return [perch[0] + now.x - before.x, perch[1] + now.y - before.y];
        }, signal);
        // Reduced motion: it lands once and stays there
        if (prefersReducedMotion()) return;
      }
      await wait(2800 + Math.random() * 3700, signal);
    }
  });
  return () => walk.abort();
}

/** Comes onto the help button that is open in the form, and stays on it until the returned function is called. */
export function visitOpenHelp(mascot: Mascot, host: HTMLElement) {
  const button = host.querySelector("[data-mascot-target][aria-expanded=true]");
  if (!button) return;
  const place = (): Point => {
    const rect = button.getBoundingClientRect();
    return [rect.x + rect.width / 2, rect.y + rect.height / 2];
  };
  // The form changes size (section closed, message): it stays on its button
  const resizes = new ResizeObserver(() => mascot.snapTo(place()));
  const visit = play(async (signal) => {
    await mascot.goTo(place, signal, HURRIED_PACE);
    mascot.press();
    resizes.observe(host);
  });
  return () => {
    visit.abort();
    resizes.disconnect();
  };
}
