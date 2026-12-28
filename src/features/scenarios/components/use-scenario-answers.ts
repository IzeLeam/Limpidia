import { useCallback, useMemo, useState } from "react";

import { changedAnswers, type Answers, type AnswerValue } from "@/features/tax-form/answers";

/** Only the boxes that differ from the tax file are kept: typing its answer again undoes the change. */
export function useScenarioAnswers(baseAnswers: Answers, initialChanges: Answers) {
  const [changes, setChanges] = useState(() =>
    changedAnswers(baseAnswers, { ...baseAnswers, ...initialChanges }),
  );
  const answers = useMemo(() => ({ ...baseAnswers, ...changes }), [baseAnswers, changes]);
  const changeAnswer = useCallback(
    (code: string, value: AnswerValue) =>
      setChanges((current) => {
        const others = Object.fromEntries(
          Object.entries(current).filter(([otherCode]) => otherCode !== code),
        );
        return baseAnswers[code] === value ? others : { ...others, [code]: value };
      }),
    [baseAnswers],
  );
  return { changes, answers, changeAnswer };
}
