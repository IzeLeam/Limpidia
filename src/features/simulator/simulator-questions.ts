import { activeQuestions } from "@/features/guide/questionnaire";
import { type Choices } from "@/features/guide/questions/question";
import { type Answers } from "@/features/tax-form/answers";

/** Questions of the guide that the public simulator asks. To ask one more, add its id. */
const SIMULATOR_QUESTION_IDS = [
  "familyStatus",
  "wages",
  "partnerWages",
  "children",
  "singleParent",
  "pensions",
  "untaxedIn2025",
];

/** Those that concern this household. The optional ones count as ticked: there is no checklist here. */
export const simulatorQuestions = (answers: Answers, choices: Choices) =>
  activeQuestions(answers, SIMULATOR_QUESTION_IDS, choices).filter(({ id }) =>
    SIMULATOR_QUESTION_IDS.includes(id),
  );
