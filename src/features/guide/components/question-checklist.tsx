import { answerInWords, checklistItems, isAnswered } from "@/features/guide/questionnaire";
import { type Choices, type Question } from "@/features/guide/questions/question";
import { type Answers } from "@/features/tax-form/answers";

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
    <div className="mt-7 border-t border-rule">
      {checklistItems(answers, choices).map((item) => (
        <label
          key={item.id}
          className="group relative flex min-h-13 cursor-pointer items-center gap-4 border-b border-line px-2.5 py-2 font-serif text-[1.25rem] leading-tight transition-[background-color,color] duration-150 hover:bg-accent-wash has-checked:text-accent"
        >
          {/* The native checkbox keeps the keyboard and the screen readers; the box beside it is what is seen */}
          <input
            type="checkbox"
            className="peer absolute size-5.5 opacity-0"
            checked={checkedItems.includes(item.id)}
            onChange={(event) => onToggle(item, event.target.checked)}
          />
          <svg
            viewBox="0 0 20 20"
            className="size-5.5 flex-none rounded-[3px] border border-field-border bg-field fill-none stroke-on-primary stroke-2 transition-[background-color,border-color] duration-150 peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sage"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path
              d="m4.5 10.5 4 4 7.5-9"
              className="opacity-0 transition-[stroke-dashoffset] duration-260 ease-out-expo group-has-checked:opacity-100 group-has-checked:[stroke-dashoffset:0]"
              strokeDasharray={18}
              strokeDashoffset={18}
            />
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
