import type { RefObject } from "react";

import { useScene } from "@/features/landing/scene";
import type { Point } from "@/features/mascot/motion";

import { TAX_FILE_LINES } from "./tax-file-lines";

/** The readable share of the tax file at rest, in %. */
export const RESTING_SHARE = 62;

const MASCOT_OFFSET = 42; // px: just under the padlock, which it pushes
const EDITED_LINES = ["children", "wages", "donations"];

/** The mascot changes three values, then slides the padlock from one side to the other. Returns true meanwhile. */
export function useEncryptionScene(
  zone: RefObject<HTMLElement | null>,
  share: number,
  setShare: (share: number) => void,
  taxFile: { reset: () => void; addOneStep: (index: number) => void },
) {
  const padlockPosition = (at: number): Point => {
    if (!zone.current) throw new Error("The encryption demo is not mounted");
    const rect = zone.current.getBoundingClientRect();
    return [rect.left + (at / 100) * rect.width, rect.top + rect.height / 2 + MASCOT_OFFSET];
  };

  return useScene(
    zone,
    async (actor) => {
      taxFile.reset();
      let currentShare = share;
      const slidePadlockTo = async (target: number, durationMs: number) => {
        const start = currentShare;
        await actor.follow(durationMs, (progress) => {
          const next = start + (target - start) * progress;
          setShare(next);
          return padlockPosition(next);
        });
        currentShare = target;
      };

      if (currentShare < RESTING_SHARE) {
        await actor.goTo(() => padlockPosition(currentShare));
        await slidePadlockTo(RESTING_SHARE, 900);
      }
      for (const lineId of EDITED_LINES) {
        await actor.goTo(`[data-demo="${lineId}"] button:last-of-type`);
        actor.press();
        taxFile.addOneStep(TAX_FILE_LINES.findIndex((line) => line.id === lineId));
        await actor.wait(1300);
      }
      await actor.goTo(() => padlockPosition(currentShare));
      actor.press();
      await slidePadlockTo(0, 1700);
      await actor.wait(1600);
      await slidePadlockTo(100, 2200);
      actor.hop();
      await actor.wait(1500);
      await slidePadlockTo(RESTING_SHARE, 1000);
      actor.stroll('[data-demo="wages"]');
      await actor.wait(4000);
    },
    { onInk: true },
  );
}
