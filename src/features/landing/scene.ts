import { useEffect, useRef, useState, type RefObject } from "react";

import type { Point } from "@/features/mascot/motion";

/** An element of the scene (CSS selector), or a point of the screen. */
export type Target = string | (() => Point);

/** What the mascot can do in a scene. Every pause and trip is interrupted when the scene is aborted. */
export type Actor = {
  wait: (ms: number) => Promise<void>;
  /** Looks at the target, then goes there. `spot`: where to stand in the element (0 to 1, centre by default). */
  goTo: (target: Target, spot?: Point) => Promise<void>;
  /** Presses on the spot; the highlighted element gets a wash. */
  press: (highlight?: string) => void;
  /** Follows a gesture frame by frame: `placeAt` receives the eased progress (0 to 1) and returns where to stand. */
  follow: (durationMs: number, placeAt: (progress: number) => Point) => Promise<void>;
  /** Moves aside a little, eyes on the target. */
  stroll: (gazeTarget: string) => void;
  hop: () => void;
};

export type Scene = (actor: Actor) => Promise<void>;

type SceneOptions = {
  /** The section has the ink background. */
  onInk?: boolean;
  /** Pause before the scene when it is the first one of the visit. */
  openingDelayMs?: number;
};

export type Role = SceneOptions & { play: Scene; setPlaying: (isPlaying: boolean) => void };

/** The scenes of the page, by the element where they take place. */
export const roles = new Map<HTMLElement, Role>();

/**
 * Gives the mascot a scene, played in a loop while `ref` is the section on screen (see director.ts).
 * Returns true during the demonstration.
 */
export function useScene(
  ref: RefObject<HTMLElement | null>,
  scene: Scene,
  { onInk, openingDelayMs }: SceneOptions = {},
) {
  const [isPlaying, setPlaying] = useState(false);
  const latestScene = useRef(scene);
  useEffect(() => {
    latestScene.current = scene;
  });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    roles.set(element, {
      play: (actor) => latestScene.current(actor),
      setPlaying,
      onInk,
      openingDelayMs,
    });
    return () => {
      roles.delete(element);
    };
  }, [ref, onInk, openingDelayMs]);
  return isPlaying;
}
