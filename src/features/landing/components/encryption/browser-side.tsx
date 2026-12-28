import { cn } from "@/lib/cn";

import { SaveConfirmation } from "./save-confirmation";
import { SideTitle } from "./side-title";
import { TAX_FILE_LINES, type TaxFileLine } from "./tax-file-lines";
import type { LastSave } from "./use-demo-tax-file";
import { ValueAdjuster } from "./value-adjuster";

/** Laid over the server's side and cut at the padlock. A sheet of paper, light in both themes. */
export function BrowserSide({
  values,
  lastSave,
  isAnnounced,
  onChange,
  onKeyboardFocus,
}: {
  values: number[];
  lastSave: LastSave;
  isAnnounced: boolean;
  onChange: (index: number, direction: 1 | -1) => void;
  /** A control reached with the keyboard may be hidden behind the padlock. */
  onKeyboardFocus: () => void;
}) {
  return (
    <div
      data-theme="light"
      className="absolute inset-0 bg-surface px-(--side-padding) pb-3 text-foreground [clip-path:inset(0_calc(100%_-_var(--share)*100%)_0_0)]"
      onFocus={({ target }) => {
        if (target.matches(":focus-visible")) onKeyboardFocus();
      }}
    >
      <SideTitle>Votre navigateur</SideTitle>
      {TAX_FILE_LINES.map((line, index) => (
        <Line
          key={line.id}
          line={line}
          value={values[index]}
          saveCount={lastSave.lineId === line.id ? lastSave.count : 0}
          isAnnounced={isAnnounced}
          onChange={(direction) => onChange(index, direction)}
        />
      ))}
    </div>
  );
}

/**
 * `saveCount`: 0 unless this line is the last one saved. As a key, it plays the animations again at each save.
 * On a phone, the confirmation takes the place of the label for a moment.
 */
function Line({
  line,
  value,
  saveCount,
  isAnnounced,
  onChange,
}: {
  line: TaxFileLine;
  value: number;
  saveCount: number;
  isAnnounced: boolean;
  onChange: (direction: 1 | -1) => void;
}) {
  const isSaved = saveCount > 0;
  return (
    <div
      data-demo={line.id}
      className="relative isolate grid h-(--row-height) grid-cols-[auto_1fr] content-center items-center gap-x-3 border-t border-line md:grid-cols-[10rem_auto_1fr] md:content-normal md:gap-6"
      role="group"
      aria-label={line.label}
    >
      {isSaved && (
        <i
          key={`flash-${saveCount}`}
          className="absolute -inset-x-(--side-padding) inset-y-0 -z-1 origin-left animate-flash bg-sage-wash motion-reduce:hidden"
        />
      )}
      <span
        key={`label-${saveCount}`}
        className={cn(
          "text-muted max-md:col-start-1 max-md:row-start-1",
          isSaved && "max-md:animate-give-way",
        )}
      >
        {line.label}
      </span>
      <ValueAdjuster
        className="max-md:col-span-full max-md:row-start-2 max-md:mt-1.5"
        onChange={onChange}
      >
        {line.format(value)}
      </ValueAdjuster>
      <span
        className="max-md:col-start-1 max-md:row-start-1 max-md:motion-reduce:col-start-2"
        aria-live={isAnnounced ? "polite" : "off"}
      >
        {isSaved && <SaveConfirmation key={saveCount} />}
      </span>
    </div>
  );
}
