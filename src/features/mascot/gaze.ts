import type { Point } from "./motion";
import { MASCOT_SIZE } from "./placement";

// It keeps its eyes on what it has just done before it looks for the pointer
const ATTENTION_MS = 1700;
const EYE_TRAVEL = 3; // px

// Kept from one page to the next: the pointer may not move again for a while
let pointer: Point | null = null;

/** Moves the eyes. At rest they follow the pointer, unless `followsPointer` is false. */
export function createGaze(eyes: HTMLElement, position: () => Point, followsPointer: boolean) {
  let atRest = false;
  let restTimer: ReturnType<typeof setTimeout>;

  const lookAt = ([x, y]: Point) => {
    const [fromX, fromY] = position();
    const dx = x - fromX;
    const dy = y - fromY;
    const distance = Math.max(MASCOT_SIZE, Math.hypot(dx, dy));
    eyes.style.translate = `${(dx / distance) * EYE_TRAVEL}px ${(dy / distance) * EYE_TRAVEL}px`;
  };

  const followPointer = () => {
    if (atRest && pointer) lookAt(pointer);
  };
  const onPointerMove = (event: PointerEvent) => {
    pointer = [event.clientX, event.clientY];
    followPointer();
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("scroll", followPointer, { passive: true });

  /** During a gesture, the pointer is ignored. */
  const focus = () => {
    atRest = false;
    clearTimeout(restTimer);
  };

  return {
    lookAt,
    focus,
    /** After a gesture, it ends up looking for the pointer, even a still one. */
    rest() {
      focus();
      if (!followsPointer) return;
      restTimer = setTimeout(() => {
        atRest = true;
        followPointer();
      }, ATTENTION_MS);
    },
    stop() {
      focus();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", followPointer);
    },
  };
}
