import { animateMascot } from "@/features/mascot/animate-mascot";
import { play, type Point, wait } from "@/features/mascot/motion";
import { prefersReducedMotion } from "@/lib/prefers-reduced-motion";
import { type MascotCommand, type Surroundings } from "@extension/messages";
import { sendToPage } from "@extension/send-to-page";

import { findPerches, underCard } from "./perches";

const PACE = 800;
const PULL_MS = 650;
/** Just under the top of the window, where the edge of the card waits. */
const GRIP_Y = 12;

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
    perch = underCard;
    if (prefersReducedMotion()) {
      sendToPage({ type: "pull", progress: 1 });
      return goToPerch(signal);
    }
    await mascot.goTo(() => [place()[0], GRIP_Y], signal);
    mascot.press();
    const pull = (progress: number): Point => {
      sendToPage({ type: "pull", progress });
      const [x, y] = place();
      return [x, GRIP_Y + (y - GRIP_Y) * progress];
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
