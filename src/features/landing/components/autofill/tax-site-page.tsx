import { cn } from "@/lib/cn";

import { FormField, type FieldState } from "./form-field";
import { FORM_FIELDS } from "./form-fields";

const PAGES = ["Foyer", "Revenus et charges", "Résumé", "Signature"];
const CURRENT_PAGE = 1;

/** A drawing of the government's form. `filledCount` fields are filled; `isFilling`: the next one is about to be. */
export function TaxSitePage({
  filledCount,
  isFilling,
}: {
  filledCount: number;
  isFilling: boolean;
}) {
  const stateOf = (index: number): FieldState => {
    if (index < filledCount) return "filled";
    return isFilling && index === filledCount ? "next" : "empty";
  };
  return (
    <div className="grid gap-5 px-[clamp(1.25rem,5vw,5rem)] pt-[clamp(1.25rem,3vw,2.25rem)] pb-[clamp(1.5rem,3vw,2.25rem)] min-[900px]:pr-[calc(18rem+5vw)]">
      <Progress />
      <p className="text-[1.25rem] font-semibold">Vos revenus et vos charges</p>
      <dl>
        {FORM_FIELDS.map((field, index) => (
          <FormField key={field.id} field={field} state={stateOf(index)} />
        ))}
      </dl>
      <p className="mt-1 flex justify-between font-semibold" aria-hidden>
        <span className="rounded-[4px] border border-field-border px-5 py-[0.55rem]">
          Précédent
        </span>
        <span
          data-demo="next-page"
          className="rounded-[4px] border border-[#46607f] bg-[#46607f] px-5 py-[0.55rem] text-white"
        >
          Suivant
        </span>
      </p>
    </div>
  );
}

const Progress = () => (
  <ol className="flex gap-2 text-[0.8125rem] text-muted" aria-hidden>
    {PAGES.map((page, index) => (
      <li
        key={page}
        className={cn(
          "flex-1 border-t-4 pt-2",
          index <= CURRENT_PAGE ? "border-[#46607f]" : "border-line",
          index === CURRENT_PAGE ? "font-semibold text-foreground" : "max-[900px]:text-[0px]",
        )}
      >
        {page}
      </li>
    ))}
  </ol>
);
