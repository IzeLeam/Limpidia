import { cn } from "@/lib/cn";

import { FORM_FIELDS } from "./form-fields";
import { OfficialField, type FieldState } from "./official-field";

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
    <div className="grid gap-5 px-5 pt-6 pb-8 group-data-compact/demo:py-4 group-data-compact/demo:@xl:pr-80 group-data-compact/demo:@xl:pl-5 @2xl:px-12 @4xl:pr-88">
      <Progress />
      <p className="text-xl font-semibold group-data-compact/demo:hidden">
        Vos revenus et vos charges
      </p>
      <dl>
        {FORM_FIELDS.map((field, index) => (
          <OfficialField key={field.id} field={field} state={stateOf(index)} />
        ))}
      </dl>
      <p
        className="mt-1 flex justify-between font-semibold group-data-compact/demo:hidden"
        aria-hidden
      >
        <span className="rounded border border-field-border px-5 py-2">Précédent</span>
        <span
          data-demo="next-page"
          className="rounded border border-(--site-blue) bg-(--site-blue) px-5 py-2 text-white"
        >
          Suivant
        </span>
      </p>
    </div>
  );
}

const Progress = () => (
  <ol className="flex gap-2 text-sm text-muted group-data-compact/demo:hidden" aria-hidden>
    {PAGES.map((page, index) => (
      <li
        key={page}
        className={cn(
          "flex-1 border-t-4 pt-2",
          index <= CURRENT_PAGE ? "border-(--site-blue)" : "border-line",
          index === CURRENT_PAGE && "font-semibold text-foreground",
        )}
      >
        <span className={cn(index !== CURRENT_PAGE && "@max-4xl:hidden")}>{page}</span>
      </li>
    ))}
  </ol>
);
