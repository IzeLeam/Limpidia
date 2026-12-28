import { type AnswerValue } from "./answers";

/** An answer in words, to show the one a scenario replaces. */
export function describeAnswer(answer: AnswerValue | undefined) {
  if (typeof answer === "boolean") return answer ? "cochée" : "non cochée";
  return answer?.trim() ? answer : "vide";
}
