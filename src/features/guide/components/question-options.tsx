import { type Option } from "@/features/guide/questions/question";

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
    <div className="mt-6 grid grid-cols-1 gap-2 sm:mt-9 sm:grid-cols-2 sm:gap-2.5">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className="group min-h-14 cursor-pointer rounded border border-field-border bg-background px-4 py-2.5 text-left font-serif text-xl leading-tight transition-colors duration-150 hover:border-foreground aria-pressed:border-copper aria-pressed:bg-accent-wash aria-pressed:text-accent sm:min-h-17 sm:px-5 sm:py-3.5"
          aria-pressed={option.label === selectedLabel}
          onClick={() => onSelect(option)}
        >
          {/* A copper underline is drawn under the chosen answer */}
          <span className="bg-[linear-gradient(var(--accent),var(--accent))] bg-size-[0_2px] bg-bottom-left bg-no-repeat pb-1 transition-[background-size] duration-380 ease-out-expo group-aria-pressed:bg-size-[100%_2px]">
            {option.label}
          </span>
        </button>
      ))}
    </div>
  );
}
