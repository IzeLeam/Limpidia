import type { Dispatch, SetStateAction } from "react";

import { RangeSlider } from "@/components/ui/range-slider";
import { Stepper } from "@/components/ui/stepper";
import { ReservedWidth } from "@/features/landing/components/reserved-width";
import {
  MAX_CHILDREN,
  MAX_WAGES,
  MIN_WAGES,
  WAGE_STEP,
  type Household,
} from "@/features/landing/demo-household";

const numberFormat = new Intl.NumberFormat("fr-FR");

/** The household in one sentence, whose blanks are the controls. */
export function HouseholdSentence({
  household,
  onChange,
}: {
  household: Household;
  onChange: Dispatch<SetStateAction<Household>>;
}) {
  const update = (change: Partial<Household>) => onChange((current) => ({ ...current, ...change }));
  return (
    <p className="max-w-[34em] heading text-[clamp(1.5rem,2.55vw,2.5rem)] leading-[1.85] font-normal tracking-[-0.01em]">
      Avec <WageField value={household.wages} onChange={(wages) => update({ wages })} /> de salaires
      nets imposables par an,{" "}
      <FamilyStatusToggle
        isCouple={household.isCouple}
        onChange={(isCouple) => update({ isCouple })}
      />{" "}
      et{" "}
      <span data-demo="children">
        <Stepper
          value={household.childCount}
          max={MAX_CHILDREN}
          name="Enfants à charge"
          decrementLabel="Retirer un enfant à charge"
          incrementLabel="Ajouter un enfant à charge"
          onChange={(childCount) => update({ childCount })}
        />
      </span>{" "}
      <ReservedWidth widest="enfants">
        <span>{household.childCount >= 2 ? "enfants" : "enfant"}</span>
      </ReservedWidth>{" "}
      à charge :
    </p>
  );
}

/** The underline of the amount is a slider: mouse, finger or arrow keys. */
function WageField({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <span
      data-demo="wages"
      className="relative inline-flex items-baseline border-b-2 border-transparent font-medium whitespace-nowrap lining-nums tabular-nums"
    >
      <ReservedWidth widest={numberFormat.format(MAX_WAGES)} className="px-[0.08em]">
        <span>{numberFormat.format(value)}</span>
      </ReservedWidth>
      &nbsp;€
      <RangeSlider
        value={value}
        min={MIN_WAGES}
        max={MAX_WAGES}
        step={WAGE_STEP}
        label="Salaires nets imposables du foyer, par an"
        onChange={onChange}
      />
    </span>
  );
}

function FamilyStatusToggle({
  isCouple,
  onChange,
}: {
  isCouple: boolean;
  onChange: (isCouple: boolean) => void;
}) {
  return (
    <span className="whitespace-nowrap" role="group" aria-label="Situation">
      <StatusOption name="single" isSelected={!isCouple} onSelect={() => onChange(false)}>
        seul(e)
      </StatusOption>
      <span className="mx-[0.12em] text-rule" aria-hidden>
        /
      </span>
      <StatusOption name="couple" isSelected={isCouple} onSelect={() => onChange(true)}>
        en couple
      </StatusOption>
    </span>
  );
}

/** Both words stay visible: the chosen one is in ink, underlined in copper. */
function StatusOption({
  name,
  isSelected,
  onSelect,
  children,
}: {
  name: string;
  isSelected: boolean;
  onSelect: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      data-demo={name}
      className="cursor-pointer rounded-t-[2px] border-b-2 border-transparent px-[0.08em] font-medium text-muted transition-[color,border-color,background-color] duration-150 ease-[ease] hover:bg-accent-wash hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-sage aria-pressed:border-copper aria-pressed:text-foreground"
      aria-pressed={isSelected}
      onClick={onSelect}
    >
      {children}
    </button>
  );
}
