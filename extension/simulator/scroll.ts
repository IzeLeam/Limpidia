import { clamp, easeInOut, type Point } from "@/features/mascot/motion";

/** The form scrolls inside a column of the page, not with the window. */
function findScroller(element: Element): Element {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    const scrolls = /auto|scroll/.test(getComputedStyle(parent).overflowY);
    if (scrolls && parent.scrollHeight > parent.clientHeight) return parent;
  }
  return document.documentElement;
}

let lastScroll = 0;

/**
 * Brings the element to the middle of the window, or as close as the page allows, and returns at once where its centre
 * will be. The browser's own smooth scroll takes a time that we do not choose.
 */
export function scrollToCenter(element: Element, durationMs: number): Point {
  const scroller = findScroller(element);
  const { left, top, width, height } = element.getBoundingClientRect();
  const from = scroller.scrollTop;
  const to = clamp(
    from + top + height / 2 - innerHeight / 2,
    0,
    scroller.scrollHeight - scroller.clientHeight,
  );
  const start = performance.now();
  const scroll = ++lastScroll;
  const step = (now: number) => {
    if (scroll !== lastScroll) return;
    const progress = durationMs ? clamp((now - start) / durationMs, 0, 1) : 1;
    scroller.scrollTop = from + (to - from) * easeInOut(progress);
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  return [left + width / 2, top + height / 2 - (to - from)];
}
