import { type Point } from "@/features/mascot/motion";
import { type CardMessage, type MascotCommand, type MascotMessage } from "@extension/messages";
import { formRightEdge } from "@extension/simulator/simulator-form";
import { type SimulatorPage } from "@extension/simulator/simulator-page";

import { addExtensionFrame } from "./extension-frame";

const CARD_WIDTH = 320;
const CARD_MARGIN = 16;
/** The card does not depend on the mascot: without it, it comes down by itself. */
const MASCOT_TIMEOUT_MS = 3000;

/** The card and the mascot over the page: the mascot brings the card down, then stays around it. */
export function createOverlay({ isSimplified, taxYear }: SimulatorPage) {
  let cardHeight = 0;
  let isMascotReady = false;
  let isOpen = true;
  let hasEntered = false;
  let pullProgress = 0;

  const parameters = new URLSearchParams({ taxYear, ...(isSimplified && { simplified: "" }) });
  const card = addExtensionFrame<CardMessage>(
    {
      path: `card.html?${parameters}`,
      title: "Limpidia",
      style: {
        top: `${CARD_MARGIN}px`,
        right: `${CARD_MARGIN}px`,
        width: `${CARD_WIDTH}px`,
        maxWidth: `calc(100vw - ${2 * CARD_MARGIN}px)`,
        height: "0",
      },
    },
    (message) => {
      if (message.type === "close") return close();
      cardHeight = message.height;
      card.frame.style.height = `${message.frameHeight}px`;
      if (hasEntered) lowerCard(pullProgress); // it may grow while it waits above the window
      if (hasEntered) tellMascot({ type: "surroundings", surroundings: surroundings() });
      else enter();
    },
  );
  const mascot = addExtensionFrame<MascotMessage>(
    {
      path: "mascot.html",
      title: "",
      style: { inset: "0", width: "100%", height: "100%", pointerEvents: "none" },
    },
    (message) => {
      if (message.type === "pull") return lowerCard(message.progress);
      isMascotReady = true;
      enter();
    },
  );
  mascot.frame.ariaHidden = "true";
  mascot.frame.tabIndex = -1;

  const tellMascot = (command: MascotCommand) => mascot.send(command);

  const surroundings = () => {
    const width = card.frame.offsetWidth;
    return {
      card: { left: card.frame.offsetLeft, top: CARD_MARGIN, width, height: cardHeight },
      formRight: formRightEdge(),
    };
  };

  /** From 0, just above the window, to 1, in place. */
  function lowerCard(progress: number) {
    pullProgress = progress;
    const offset = (progress - 1) * (cardHeight + CARD_MARGIN);
    card.frame.style.transform = progress === 1 ? "" : `translateY(${offset}px)`;
  }

  function enter() {
    if (!isMascotReady || cardHeight === 0 || !isOpen) return;
    hasEntered = true;
    lowerCard(0);
    tellMascot({ type: "enter", surroundings: surroundings() });
  }

  function close() {
    isOpen = false;
    hasEntered = false;
    card.frame.style.display = "none";
    tellMascot({ type: "leave" });
  }

  card.frame.style.transform = "translateY(-200vh)";
  setTimeout(() => {
    if (!isMascotReady) lowerCard(1);
  }, MASCOT_TIMEOUT_MS);
  window.addEventListener(
    "pointermove",
    ({ clientX, clientY }) => tellMascot({ type: "pointer", at: [clientX, clientY] }),
    { passive: true },
  );
  window.addEventListener("resize", () => {
    if (hasEntered) tellMascot({ type: "surroundings", surroundings: surroundings() });
  });

  return {
    toggle() {
      if (isOpen) return close();
      isOpen = true;
      card.frame.style.display = "";
      enter();
    },
    /** The mascot takes a value to its box, in the time given. */
    carry(to: Point, durationMs: number) {
      lowerCard(1); // the member was quicker than the entrance
      tellMascot({ type: "carry", to, durationMs });
    },
    finish: () => tellMascot({ type: "finish" }),
  };
}

export type Overlay = ReturnType<typeof createOverlay>;
