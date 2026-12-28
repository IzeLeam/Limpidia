import { useState } from "react";

import { encrypt } from "./encrypt";
import { TAX_FILE_LINES } from "./tax-file-lines";

const INITIAL_VALUES = TAX_FILE_LINES.map((line) => line.initialValue);

const replaceAt = <T>(list: T[], index: number, value: T) =>
  list.map((current, i) => (i === index ? value : current));

/** The line saved last, and how many saves there have been: each one plays the confirmation again. */
export type LastSave = { lineId: string; count: number };

/** Each value is saved as soon as it changes, and its encrypted line changes with it. */
export function useDemoTaxFile() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [ciphertexts, setCiphertexts] = useState(() =>
    TAX_FILE_LINES.map((line) => line.ciphertext),
  );
  const [lastSave, setLastSave] = useState<LastSave>({ lineId: "", count: 0 });

  const save = (index: number, value: number) => {
    const { id, label } = TAX_FILE_LINES[index];
    setValues((current) => replaceAt(current, index, value));
    setLastSave(({ count }) => ({ lineId: id, count: count + 1 }));
    encrypt(`${label} : ${value}`).then((ciphertext) =>
      setCiphertexts((current) => replaceAt(current, index, ciphertext)),
    );
  };

  return {
    values,
    ciphertexts,
    lastSave,
    changeBy(index: number, direction: 1 | -1) {
      const { step, max } = TAX_FILE_LINES[index];
      const value = Math.min(max, Math.max(0, values[index] + direction * step));
      if (value !== values[index]) save(index, value);
    },
    /** For the demonstration, which starts from the initial values. */
    addOneStep: (index: number) => save(index, INITIAL_VALUES[index] + TAX_FILE_LINES[index].step),
    reset: () => setValues(INITIAL_VALUES),
  };
}
