import { BlurredRows, PlusOnly } from "@/features/billing/components/plus-only";
import { PreviewAmount, PreviewList, PreviewRow } from "@/features/billing/components/preview-list";
import { previewIdeas } from "@/features/scenarios/ideas";
import { type Answers } from "@/features/tax-form/answers";
import { differenceColor, formatDifference } from "@/lib/signed-amount";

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
    <section aria-labelledby="ideas-title">
      <h2 id="ideas-title" className="mb-3 heading text-2xl">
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
