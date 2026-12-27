import { type Option } from "@/features/guide/questions/question";

import styles from "./question-options.module.css";

/** One button per answer. The answer already in the tax file is marked; pressing it confirms it and moves on. */
export function QuestionOptions({
  options,
  selectedLabel,
  onSelect,
}: {
  options: Option[];
  selectedLabel: string;
  onSelect: (option: Option) => void;
}) {
  return (
    <div className={styles.options}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className={styles.option}
          aria-pressed={option.label === selectedLabel}
          onClick={() => onSelect(option)}
        >
          <span className={styles.label}>{option.label}</span>
        </button>
      ))}
    </div>
  );
}
