import { cn } from "@/lib/cn";

import type { FORM_FIELDS } from "./form-fields";

/** `next`: about to be filled. */
export type FieldState = "empty" | "next" | "filled";

export function OfficialField({
  field: { id, box, label, value },
  state,
}: {
  field: (typeof FORM_FIELDS)[number];
  state: FieldState;
}) {
  return (
    <div
      data-demo={id}
      className="grid grid-cols-[minmax(0,1fr)_minmax(0,10rem)] items-center gap-4 py-1.5 group-data-compact/demo:grid-cols-[minmax(0,1fr)_7.5rem] group-data-compact/demo:py-1 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,16rem)]"
    >
      <dt>{label}</dt>
      <dd className="flex justify-end tabular-nums">
        {box && (
          <span className="grid w-11 place-items-center rounded-l border border-r-0 border-field-border bg-(--browser-chrome) text-sm font-semibold @4xl:w-13">
            {box}
          </span>
        )}
        <span
          className={cn(
            "h-10 flex-1 border border-field-border bg-field px-3 text-right text-lg/9 [transition:border-color_200ms,background-color_600ms] group-data-compact/demo:h-8 group-data-compact/demo:text-base/7",
            box ? "rounded-r" : "rounded",
            state === "next" && "border-favorable bg-sage-wash outline outline-favorable",
          )}
        >
          {/* The digits are typed one by one, with nobody at the keyboard */}
          <span
            className={cn(
              "inline-block",
              state === "filled"
                ? "[clip-path:inset(0)] [transition:clip-path_380ms_steps(6)]"
                : "[clip-path:inset(0_100%_0_0)]",
            )}
          >
            {value}
          </span>
        </span>
      </dd>
    </div>
  );
}
