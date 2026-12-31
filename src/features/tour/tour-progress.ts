import { useMemo, useSyncExternalStore } from "react";

import type { MissionId, TourId } from "./missions";

type TourProgress = {
  done: MissionId[];
  closed: TourId[];
  /** Undefined until the member chooses. */
  isReduced?: boolean;
};

const NOTHING_DONE: TourProgress = { done: [], closed: [] };
const CHANGED = "limpidia-tour";
const storageKey = (userId: string) => `limpidia-tour-${userId}`;

/** Null when the browser refuses to store anything: there is no tour then, as it could not be closed. */
function readSaved(userId: string) {
  try {
    return localStorage.getItem(storageKey(userId)) ?? "{}";
  } catch {
    return null;
  }
}

function parse(saved: string | null): TourProgress {
  try {
    return { ...NOTHING_DONE, ...JSON.parse(saved ?? "{}") };
  } catch {
    return NOTHING_DONE;
  }
}

/** Kept on this device, in clear text: it says which pages were discovered, and nothing of the answers. */
function save(userId: string, change: Partial<TourProgress>) {
  try {
    const progress = { ...parse(readSaved(userId)), ...change };
    localStorage.setItem(storageKey(userId), JSON.stringify(progress));
  } catch {
    return;
  }
  dispatchEvent(new Event(CHANGED));
}

export function completeMission(userId: string, mission: MissionId) {
  const { done } = parse(readSaved(userId));
  if (!done.includes(mission)) save(userId, { done: [...done, mission] });
}

export const reduceTour = (userId: string, isReduced: boolean) => save(userId, { isReduced });

export function closeTour(userId: string, tour: TourId) {
  save(userId, { closed: [...parse(readSaved(userId)).closed, tour], isReduced: undefined });
}

export const restartTour = (userId: string) =>
  save(userId, { ...NOTHING_DONE, isReduced: undefined });

/** "storage" tells what another tab did, such as the page the extension reads the tax file from. */
function subscribe(onChange: () => void) {
  addEventListener(CHANGED, onChange);
  addEventListener("storage", onChange);
  return () => {
    removeEventListener(CHANGED, onChange);
    removeEventListener("storage", onChange);
  };
}

/** Null on the server, and when nothing can be stored. */
export function useTourProgress(userId: string): TourProgress | null {
  const saved = useSyncExternalStore(
    subscribe,
    () => readSaved(userId),
    () => null,
  );
  return useMemo(() => (saved === null ? null : parse(saved)), [saved]);
}
