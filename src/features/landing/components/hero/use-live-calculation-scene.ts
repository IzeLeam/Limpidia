import { useRef, type Dispatch, type RefObject, type SetStateAction } from "react";

import {
  MAX_CHILDREN,
  MAX_WAGES,
  MIN_WAGES,
  WAGE_STEP,
  type Household,
  type VariantId,
} from "@/features/landing/demo-household";
import { useScene, type Actor } from "@/features/landing/scene";
import { clamp, type Point } from "@/features/mascot/motion";

const OPENING_DELAY_MS = 2500;
const GESTURE_MS = 4500; // from one gesture to the next
const READING_MS = 5500; // longer, to read what a variant changes
const SLIDE_MS = 1600;
const THUMB_WIDTH = 16;
const RESULT = '[data-demo="result"]';

/**
 * The mascot plays with the controls, one gesture every few seconds, so that visitors see they can do the same.
 * Returns true during the demonstration.
 */
export function useLiveCalculationScene(
  zone: RefObject<HTMLElement | null>,
  household: Household,
  setHousehold: Dispatch<SetStateAction<Household>>,
  setVariant: Dispatch<SetStateAction<VariantId | null>>,
) {
  const nextGesture = useRef(0);

  const slideWagesTo = (target: number) => async (actor: Actor) => {
    const start = household.wages;
    await actor.goTo(() => thumbPosition(zone.current, start));
    actor.press('[data-demo="wages"]');
    await actor.follow(SLIDE_MS, (progress) => {
      const exactWages = start + (target - start) * progress;
      const wages = Math.round(exactWages / WAGE_STEP) * WAGE_STEP;
      setHousehold((current) => (current.wages === wages ? current : { ...current, wages }));
      return thumbPosition(zone.current, exactWages);
    });
    await actor.wait(300);
    actor.stroll(RESULT);
    await actor.wait(GESTURE_MS - SLIDE_MS - 300);
  };

  const click =
    (
      button: string,
      onClick: () => void,
      {
        highlight = button,
        durationMs = GESTURE_MS,
      }: { highlight?: string; durationMs?: number } = {},
    ) =>
    async (actor: Actor) => {
      await actor.goTo(button);
      actor.press(highlight);
      onClick();
      await actor.wait(450);
      actor.stroll(RESULT);
      await actor.wait(durationMs - 450);
    };

  const changeChildCount = (change: 1 | -1) =>
    click(
      `[data-demo="children"] button:${change > 0 ? "last" : "first"}-of-type`,
      () =>
        setHousehold((current) => ({
          ...current,
          childCount: clamp(current.childCount + change, 0, MAX_CHILDREN),
        })),
      { highlight: '[data-demo="children"] output' },
    );

  const setCouple = (isCouple: boolean) =>
    click(`[data-demo="${isCouple ? "couple" : "single"}"]`, () =>
      setHousehold((current) => ({ ...current, isCouple })),
    );

  const select = (variant: VariantId) =>
    click(`[data-demo="${variant}"]`, () => setVariant(variant), { durationMs: READING_MS });
  const unselect = (variant: VariantId) =>
    click(`[data-demo="${variant}"]`, () => setVariant(null));

  const playNextGesture = (actor: Actor) => {
    const gestures = [
      slideWagesTo(58000),
      setCouple(true),
      changeChildCount(1),
      select("donation"),
      unselect("donation"),
      changeChildCount(1),
      slideWagesTo(31000),
      setCouple(false),
      select("homeHelp"),
      unselect("homeHelp"),
      changeChildCount(-1),
      changeChildCount(-1),
      slideWagesTo(42000),
    ];
    const gesture = gestures[nextGesture.current % gestures.length];
    nextGesture.current++;
    return gesture(actor);
  };

  return useScene(zone, playNextGesture, { openingDelayMs: OPENING_DELAY_MS });
}

/** Where the thumb of the wage slider stands on the screen for an amount. */
function thumbPosition(zone: HTMLElement | null, wages: number): Point {
  const slider = zone?.querySelector('[data-demo="wages"] input');
  if (!slider) throw new Error("The wage slider is missing");
  const rail = slider.getBoundingClientRect();
  const progress = clamp((wages - MIN_WAGES) / (MAX_WAGES - MIN_WAGES), 0, 1);
  return [
    rail.left + THUMB_WIDTH / 2 + progress * (rail.width - THUMB_WIDTH),
    rail.top + rail.height / 2,
  ];
}
