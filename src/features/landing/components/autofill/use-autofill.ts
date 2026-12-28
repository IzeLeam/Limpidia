import { useEffect, useState } from "react";

import { FORM_FIELDS } from "./form-fields";

const FIELD_MS = 550;
export const AUTOFILL_MS = FIELD_MS * FORM_FIELDS.length;

/** Fills in the page one field after the other. It starts filled, which is also what a visitor without script sees. */
export function useAutofill() {
  const [filledCount, setFilledCount] = useState(FORM_FIELDS.length);
  const [isRunning, setRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setTimeout(() => {
      setFilledCount(filledCount + 1);
      if (filledCount + 1 >= FORM_FIELDS.length) setRunning(false);
    }, FIELD_MS);
    return () => clearTimeout(timer);
  }, [isRunning, filledCount]);

  return {
    filledCount,
    isRunning,
    start() {
      setFilledCount(0);
      setRunning(true);
    },
    clear() {
      setRunning(false);
      setFilledCount(0);
    },
  };
}
