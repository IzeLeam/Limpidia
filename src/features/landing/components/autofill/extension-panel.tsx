import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/ui/logo";
import { cn } from "@/lib/cn";

import { FORM_FIELDS } from "./form-fields";

/** The panel of the extension: over the page when there is room, above it otherwise. */
export function ExtensionPanel({
  isOpen,
  filledCount,
  isFilling,
  onFill,
  onClear,
}: {
  isOpen: boolean;
  filledCount: number;
  isFilling: boolean;
  onFill: () => void;
  onClear: () => void;
}) {
  const isDone = filledCount === FORM_FIELDS.length;
  return (
    <div
      data-demo="extension-panel"
      inert={!isOpen}
      className={cn(
        "border-field-border bg-background px-5 pt-5 pb-5 [transition:opacity_200ms,translate_350ms_var(--ease-out-expo)] group-data-compact/demo:py-4 @max-4xl:border-b group-data-compact/demo:@xl:absolute group-data-compact/demo:@xl:top-1.5 group-data-compact/demo:@xl:right-3 group-data-compact/demo:@xl:w-68 group-data-compact/demo:@xl:rounded-lg group-data-compact/demo:@xl:border @4xl:absolute @4xl:top-1.5 @4xl:right-11 @4xl:w-68 @4xl:rounded-lg @4xl:border",
        !isOpen && "-translate-y-2.5 opacity-0",
      )}
    >
      <Wordmark label="Limpidia" className="h-6" />
      <p className="mt-3 @4xl:min-h-12">{describeProgress(isDone, isFilling)}</p>
      <div className="mt-2 mb-4 h-1 bg-line" aria-hidden>
        <i
          className="block h-full origin-left bg-favorable transition-transform duration-400 ease-out-expo"
          style={{ scale: `${filledCount / FORM_FIELDS.length} 1` }}
        />
      </div>
      <Button
        type="button"
        variant="primary"
        className="w-full"
        onClick={isDone ? onClear : onFill}
        disabled={isFilling}
      >
        {isDone ? "Recommencer" : "Remplir la page"}
      </Button>
    </div>
  );
}

function describeProgress(isDone: boolean, isFilling: boolean) {
  if (isDone) return "Tout est rempli. Relisez avant de signer.";
  return isFilling ? "Remplissage en cours…" : "Votre dossier est prêt à reporter.";
}
