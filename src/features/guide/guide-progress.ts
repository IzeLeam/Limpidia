type GuideProgress = { isOpen: boolean; stepId?: string };

const storageKey = (userId: string) => `limpidia-guide-${userId}`;

/** Where the member left the guide on this device, or null. */
export function readGuideProgress(userId: string): GuideProgress | null {
  try {
    return JSON.parse(localStorage.getItem(storageKey(userId)) ?? "null");
  } catch {
    return null;
  }
}

/** Without a step, the one already saved is kept. Stored in clear text: the step must say nothing of the answers. */
export function saveGuideProgress(userId: string, isOpen: boolean, stepId?: string) {
  const progress: GuideProgress = {
    isOpen,
    stepId: stepId ?? readGuideProgress(userId)?.stepId,
  };
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(progress));
  } catch {
    // Storage refused by the browser: the guide will start again from the first question
  }
}
