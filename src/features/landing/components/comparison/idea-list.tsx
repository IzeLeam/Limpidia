import { CheckMark } from "@/features/landing/components/check-mark";
import { RevealBlock } from "@/features/landing/components/reveal";
import type { EstimatedIdea, IdeaId } from "@/features/landing/scenario-ideas";
import { differenceColor } from "@/features/landing/tax-difference";
import { cn } from "@/lib/cn";
import { formatEuros } from "@/lib/format";

const formatSigned = (amount: number) =>
  `${amount > 0 ? "+" : "−"} ${formatEuros(Math.abs(amount))}`;

/** The ideas to tick, each with its effect on the tax when it is alone. */
export function IdeaList({
  ideas,
  selected,
  onToggle,
}: {
  ideas: EstimatedIdea[];
  selected: IdeaId[];
  onToggle: (id: IdeaId) => void;
}) {
  return (
    <RevealBlock role="group" aria-labelledby="ideas">
      <p id="ideas" className="mb-3 heading text-[1.75rem] italic">
        Et si…
      </p>
      {ideas.map(({ id, label, effect }) => (
        <button
          key={id}
          type="button"
          data-demo={id}
          className="group/idea grid min-h-14 w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 border-t border-line py-2 text-left text-[1.0625rem] last:border-b focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
          aria-pressed={selected.includes(id)}
          onClick={() => onToggle(id)}
        >
          <Checkbox isChecked={selected.includes(id)} />
          <span>{label}</span>
          <span className={cn("numeral text-[1.25rem] whitespace-nowrap", differenceColor(effect))}>
            {formatSigned(effect)}
          </span>
        </button>
      ))}
    </RevealBlock>
  );
}

/** Drawn inside a button, which carries the state. */
const Checkbox = ({ isChecked }: { isChecked: boolean }) => (
  <span
    data-demo="checkbox"
    className={cn(
      "grid size-6 place-items-center rounded-[3px] border-[1.5px] transition-[background-color,border-color] duration-150 ease-[ease] group-hover/idea:border-foreground",
      isChecked ? "border-primary bg-primary" : "border-field-border bg-field",
    )}
    aria-hidden
  >
    <CheckMark
      isDrawn={isChecked}
      className="w-4 stroke-on-primary transition-[stroke-dashoffset] duration-250 ease-[ease-out]"
    />
  </span>
);
