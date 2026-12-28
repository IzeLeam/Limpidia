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
    <div className="mt-6 grid grid-cols-1 gap-2 min-[481px]:mt-9 min-[481px]:grid-cols-2 min-[481px]:gap-2.5">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className="group min-h-14 cursor-pointer rounded-[3px] border border-field-border bg-background px-4 py-2.5 text-left font-serif text-[1.3125rem] leading-[1.2] transition-[background-color,border-color,color] duration-150 hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage aria-pressed:border-copper aria-pressed:bg-accent-wash aria-pressed:text-accent min-[481px]:min-h-17 min-[481px]:px-5 min-[481px]:py-3.5"
          aria-pressed={option.label === selectedLabel}
          onClick={() => onSelect(option)}
        >
          {/* A copper underline is drawn under the chosen answer */}
          <span className="bg-[linear-gradient(var(--accent),var(--accent))] bg-size-[0_2px] bg-bottom-left bg-no-repeat pb-[3px] transition-[background-size] duration-380 ease-out-expo group-aria-pressed:bg-size-[100%_2px]">
            {option.label}
          </span>
        </button>
      ))}
    </div>
  );
}
