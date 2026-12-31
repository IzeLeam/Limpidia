"use client";
import { useEffect, useRef, useState } from "react";

import { InlineButton } from "@/components/ui/inline-button";
import { animateMascot } from "@/features/mascot/animate-mascot";
import { MascotFigure } from "@/features/mascot/components/mascot-figure";
import { SpeechBubble } from "@/features/mascot/components/speech-bubble";
import { clamp, play, wait, type Point } from "@/features/mascot/motion";

const BUBBLE_WIDTH = 320;
const EDGE = 28;
/** From the centre of the mascot to its bubble. */
const BUBBLE_GAP = 30;

/** Under the element, as far left as the bubble needs to fit on the screen. */
function standUnder(target: Element): Point {
  const { left, bottom } = target.getBoundingClientRect();
  const furthest = Math.max(EDGE, document.documentElement.clientWidth - BUBBLE_WIDTH - 2 * EDGE);
  return [clamp(left + EDGE, EDGE, furthest), bottom + EDGE];
}

/** The page decrypts before it shows anything. */
async function waitForTarget(name: string, signal: AbortSignal) {
  for (;;) {
    const target = document.querySelector(`[data-tour="${name}"]`);
    if (target) return target;
    await wait(300, signal);
  }
}

/** Comes over the page, beside what it talks about. Nothing on the page moves. */
export function TourMascot({ target, text }: { target: string; text: string }) {
  const mascot = useRef<HTMLSpanElement>(null);
  const [place, setPlace] = useState<Point | null>(null);
  const [isRead, setIsRead] = useState(false);

  useEffect(() => {
    if (!mascot.current || isRead) return;
    const animated = animateMascot(mascot.current, { pace: 900, entrySide: "right" });
    let follow: (() => void) | undefined;
    const visit = play(async (signal) => {
      const element = await waitForTarget(target, signal);
      element.scrollIntoView({ block: "nearest" });
      await animated.goTo(() => standUnder(element), signal);
      animated.press();
      follow = () => {
        if (!element.isConnected) return;
        animated.snapTo(standUnder(element));
        setPlace(standUnder(element));
      };
      follow();
      addEventListener("scroll", follow, { passive: true });
      addEventListener("resize", follow);
    });
    return () => {
      visit.abort();
      animated.stop();
      if (!follow) return;
      removeEventListener("scroll", follow);
      removeEventListener("resize", follow);
    };
  }, [target, isRead]);

  if (isRead) return null;
  return (
    // The mascot is see-through: here it stands over text
    <div
      data-tour-mascot
      className="pointer-events-none fixed inset-0 z-30 *:data-mascot:rounded-full *:data-mascot:bg-background"
    >
      <MascotFigure ref={mascot} roaming />
      {place && (
        <div
          className="absolute -translate-y-7"
          style={{
            left: place[0] + BUBBLE_GAP,
            top: place[1],
            width: `min(${BUBBLE_WIDTH}px, calc(100vw - ${place[0] + BUBBLE_GAP + 12}px))`,
          }}
        >
          <SpeechBubble role="status" className="pointer-events-auto shadow-lg">
            <p>{text}</p>
            <InlineButton className="mt-1.5" onClick={() => setIsRead(true)}>
              Compris
            </InlineButton>
          </SpeechBubble>
        </div>
      )}
    </div>
  );
}
