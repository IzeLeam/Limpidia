import type { Dispatch, SetStateAction } from "react";

import { VARIANT_IDS, VARIANTS, type VariantId } from "@/features/landing/demo-household";

export function VariantPicker({
  selected,
  onChange,
}: {
  selected: VariantId | null;
  onChange: Dispatch<SetStateAction<VariantId | null>>;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Comparer avec">
      <span className="mr-2 heading text-[1.375rem] italic">Et avec</span>
      {VARIANT_IDS.map((id) => (
        <button
          key={id}
          type="button"
          className="h-10 cursor-pointer rounded-[3px] border border-field-border px-3.5 text-[0.9375rem] transition-[background-color,border-color,color] duration-150 ease-[ease] hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage aria-pressed:border-copper aria-pressed:bg-accent-wash aria-pressed:font-semibold aria-pressed:text-accent"
          data-demo={id}
          aria-pressed={selected === id}
          onClick={() => onChange((current) => (current === id ? null : id))}
        >
          {VARIANTS[id].label}
        </button>
      ))}
    </div>
  );
}
