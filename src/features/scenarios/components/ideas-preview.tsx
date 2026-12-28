import { BlurredRows, PlusOnly } from "@/features/billing/components/plus-only";
import { PreviewAmount, PreviewList, PreviewRow } from "@/features/billing/components/preview-list";
import { previewIdeas } from "@/features/scenarios/ideas";
import { type Answers } from "@/features/tax-form/answers";
import { formatDifference } from "@/features/tax-statement/signed-amount";

import { differenceColor } from "./difference-color";

/** Other changes a scenario can hold, blurred below the ideas with a figure. */
const MORE_IDEAS = [
  "Se marier ou se pacser",
  "Accueillir un enfant",
  "Déclarer ses frais réels",
  "Louer un logement vide",
  "Faire garder son enfant",
  "Verser une pension alimentaire",
];

/** Without Plus: one idea worked out on the member's own tax file, the others kept for Plus. */
export function IdeasPreview({ baseAnswers }: { baseAnswers: Answers }) {
  return (
    <section aria-labelledby="et-si">
      <h2 id="et-si" className="mb-3 heading text-[22px]">
        Et si, sur votre dossier…
      </h2>
      <PreviewList>
        {previewIdeas(baseAnswers).map(({ label, effect }) => (
          <PreviewRow key={label} label={label}>
            {effect === null ? (
              <PlusOnly />
            ) : (
              <PreviewAmount className={differenceColor(effect)}>
                {formatDifference(effect)} d’impôt
              </PreviewAmount>
            )}
          </PreviewRow>
        ))}
        <BlurredRows labels={MORE_IDEAS} />
      </PreviewList>
    </section>
  );
}
