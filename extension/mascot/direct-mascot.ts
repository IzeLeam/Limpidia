import { animateMascot } from "@/features/mascot/animate-mascot";
import { play, type Point, wait } from "@/features/mascot/motion";
import { prefersReducedMotion } from "@/lib/prefers-reduced-motion";
import { type MascotCommand, type Surroundings } from "@extension/messages";
import { sendToPage } from "@extension/send-to-page";

import { belowCard, findPerches, PULL_DISTANCE, underCard } from "./perches";
import { pullProgress } from "./pull";

const PACE = 800;
const PULL_MS = 1100;
/** Above the window, out of sight. */
const ABOVE_Y = -40;
/** It first comes down to there, then goes back up a little to take the card. */
const ARRIVAL_Y = 100;
const AT_ONCE = 1;

const restDuration = () => 3000 + Math.random() * 3000;

/** What the mascot of the site does on the simulator. Its look and its moves are those of the site, unchanged. */
export function directMascot(element: HTMLElement) {
  const mascot = animateMascot(element, { pace: PACE, entrySide: "right" });
  let surroundings: Surroundings | undefined;
  let perch = underCard;
  let isResting = false;
  let act = new AbortController();

  /** One thing at a time: a new act interrupts the last one wherever it is. */
  const start = (sequence: (signal: AbortSignal) => Promise<void>) => {
    act.abort();
    isResting = false;
    act = play(sequence);
  };

  const place = (): Point => (surroundings ? perch(surroundings) : mascot.position());

  async function goToPerch(signal: AbortSignal) {
    isResting = false;
    await mascot.goTo(place, signal);
    isResting = true;
  }

  async function wander(signal: AbortSignal) {
    isResting = true;
    if (prefersReducedMotion()) return;
    for (;;) {
      await wait(restDuration(), signal);
      if (!surroundings) return;
      const others = findPerches(surroundings).filter((candidate) => candidate !== perch);
      perch = others[Math.floor(Math.random() * others.length)];
      await goToPerch(signal);
    }
  }

  async function bringCard(signal: AbortSignal) {
    perch = belowCard;
    if (prefersReducedMotion()) {
      sendToPage({ type: "pull", progress: 1 });
      return goToPerch(signal);
    }
    // It always enters by a side: that trip is made out of sight, for it to come down from the top, like the icons
    await mascot.goTo(() => [innerWidth - ABOVE_Y, ABOVE_Y], signal, AT_ONCE);
    mascot.snapTo([place()[0], ABOVE_Y]);
    await mascot.goTo(() => [place()[0], ARRIVAL_Y], signal);
    // It keeps its eyes up, where it has just gone, while it pulls
    await mascot.goTo(() => [place()[0], PULL_DISTANCE], signal);
    const pull = (time: number): Point => {
      const progress = pullProgress(time);
      sendToPage({ type: "pull", progress });
      const [x, y] = place();
      return [x, PULL_DISTANCE + (y - PULL_DISTANCE) * progress];
    };
    await mascot.follow(PULL_MS, pull, signal);
    await wander(signal);
  }

  async function carry([x, y]: Point, durationMs: number, signal: AbortSignal) {
    if (prefersReducedMotion()) return mascot.snapTo([x, y]);
    const [fromX, fromY] = mascot.position();
    const along = (progress: number): Point => [
      fromX + (x - fromX) * progress,
      fromY + (y - fromY) * progress,
    ];
    await mascot.follow(durationMs, along, signal);
    mascot.press();
  }

  async function finish(signal: AbortSignal) {
    perch = underCard;
    await goToPerch(signal);
    if (!prefersReducedMotion()) mascot.hop();
    await wander(signal);
  }

  return {
    perform(command: MascotCommand) {
      switch (command.type) {
        case "enter":
          surroundings = command.surroundings;
          return start(bringCard);
        case "surroundings":
          surroundings = command.surroundings;
          if (isResting) mascot.snapTo(place());
          return;
        case "carry":
          return start((signal) => carry(command.to, command.durationMs, signal));
        case "finish":
          return start(finish);
        case "leave":
          act.abort();
          isResting = false;
          return mascot.exit();
        case "pointer": {
          // The layer lets the pointer through, so it never sees it: the page tells where it is
          const [clientX, clientY] = command.at;
          window.dispatchEvent(new PointerEvent("pointermove", { clientX, clientY }));
        }
      }
    },
    stop() {
      act.abort();
      mascot.stop();
    },
  };
}
