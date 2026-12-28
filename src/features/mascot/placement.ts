import type { Point } from "./motion";

export const MASCOT_SIZE = 30;

/** Places the mascot on the page. It lives in the page, not on the screen: it scrolls with it. */
export function createPlacement(mascot: HTMLElement) {
  const position = (): Point => {
    const rect = mascot.getBoundingClientRect();
    return [rect.left + rect.width / 2, rect.top + rect.height / 2];
  };

  /** Its place in the layout, when it has not moved. */
  const origin = (): Point => {
    const parent = (mascot.offsetParent ?? document.body).getBoundingClientRect();
    return [
      parent.left + mascot.offsetLeft + MASCOT_SIZE / 2,
      parent.top + mascot.offsetTop + MASCOT_SIZE / 2,
    ];
  };

  const moveTo = ([x, y]: Point, durationMs = 0) => {
    const [originX, originY] = origin();
    // A different curve for each axis: the trip bends, and ends on its own momentum
    mascot.style.transition = durationMs
      ? `transform ${durationMs}ms cubic-bezier(0.45, 0, 0.2, 1), translate ${durationMs}ms cubic-bezier(0.25, 0.1, 0.1, 1)`
      : "none";
    mascot.style.transform = `translateX(${x - originX}px)`;
    mascot.style.translate = `0 ${y - originY}px`;
  };

  /** Reading the layout fixes the starting point, so that the next move is animated from there. */
  const jumpTo = (point: Point) => {
    moveTo(point);
    position();
  };

  return { position, origin, moveTo, jumpTo };
}
