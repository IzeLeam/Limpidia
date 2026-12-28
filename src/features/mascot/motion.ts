// Timing and geometry shared by everything that moves the mascot.

/** A point of the screen: where the centre of the mascot stands. */
export type Point = [x: number, y: number];

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const easeInOut = (progress: number) =>
  progress < 0.5 ? 2 * progress * progress : 1 - (-2 * progress + 2) ** 2 / 2;

/** `pace` is the time taken for 400 px; the shortest and the longest trips stay close to it. */
export const travelDuration = (distance: number, pace: number) =>
  pace * clamp(0.63 + distance / 1080, 0.85, 1.7);

/** A pause that an abort interrupts. */
export const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const interrupt = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", interrupt);
      resolve();
    }, ms);
    signal.addEventListener("abort", interrupt, { once: true });
  });

/** Runs a sequence of gestures. `abort()` on the result stops it wherever it is. */
export function play(sequence: (signal: AbortSignal) => Promise<void>) {
  const controller = new AbortController();
  sequence(controller.signal).catch((error) => {
    if (!controller.signal.aborted) throw error;
  });
  return controller;
}
