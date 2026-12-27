import { answerInWords, checklistItems, isAnswered } from "@/features/guide/questionnaire";
import { type Choices, type Question } from "@/features/guide/questions/question";
import { type Answers } from "@/features/tax-form/answers";

import styles from "./question-checklist.module.css";

/** What happened in the year. Each ticked item adds its own question further on. */
export function QuestionChecklist({
  answers,
  choices,
  checkedItems,
  onToggle,
}: {
  answers: Answers;
  choices: Choices;
  checkedItems: string[];
  onToggle: (item: Question, isChecked: boolean) => void;
}) {
  return (
    <div className={styles.checklist}>
      {checklistItems(answers, choices).map((item) => (
        <label key={item.id} className={styles.item}>
          <input
            type="checkbox"
            className={styles.input}
            checked={checkedItems.includes(item.id)}
            onChange={(event) => onToggle(item, event.target.checked)}
          />
          <svg viewBox="0 0 20 20" className={styles.box} aria-hidden>
            <path d="m4.5 10.5 4 4 7.5-9" />
          </svg>
          <span>{item.item}</span>
          {isAnswered(answers, item) && (
            <em className="ml-auto numeral whitespace-nowrap text-muted not-italic">
              {answerInWords(answers, item)}
            </em>
          )}
        </label>
      ))}
    </div>
  );
}
