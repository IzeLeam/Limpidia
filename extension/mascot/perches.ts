import { type Point } from "@/features/mascot/motion";
import { type Surroundings } from "@extension/messages";

export type Perch = (surroundings: Surroundings) => Point;

const CARD_INSET = 40;
const MARGIN = 60;
/** Room needed beside the form for a walk there. */
const SMALLEST_BLANK = 160;

const between = (start: number, end: number, share: number) => start + (end - start) * share;

/** From the edge of the card to the centre of the mascot that pulls it, without touching it. */
export const PULL_DISTANCE = 36;

/** Below the card, in its middle, at the distance it pulls it from. */
export const belowCard: Perch = ({ card }) => [
  card.left + card.width / 2,
  card.top + card.height + PULL_DISTANCE,
];

/** From the edge of the card to the centre of the mascot at rest: just below, clear of the card. */
const REST_DISTANCE = 24;

const restingAt =
  (across: (card: Surroundings["card"]) => number): Perch =>
  ({ card }) => [card.left + across(card), card.top + card.height + REST_DISTANCE];

/** Just under the card, in its middle. */
export const underCard = restingAt(({ width }) => width / 2);

/** Along the bottom of the card, and in the blank to the right of the form when the window is wide enough. */
export function findPerches({ card, formRight }: Surroundings): Perch[] {
  const perches: Perch[] = [
    underCard,
    restingAt(() => CARD_INSET),
    restingAt(({ width }) => width - CARD_INSET),
  ];
  const blankTop = card.top + card.height + MARGIN;
  if (innerWidth - formRight < SMALLEST_BLANK || innerHeight - blankTop < MARGIN) return perches;
  const [acrossShare, downShare] = [Math.random(), Math.random()];
  const inTheBlank: Perch = () => [
    between(formRight + MARGIN, innerWidth - MARGIN, acrossShare),
    between(blankTop, innerHeight - MARGIN, downShare),
  ];
  return [...perches, inTheBlank, inTheBlank];
}
