import { WorkspaceColumns } from "@/components/layout/workspace";
import { CheckoutButton } from "@/features/billing/components/checkout-button";
import { BlurredRows, PlusOnly } from "@/features/billing/components/plus-only";
import { PlusPlan } from "@/features/billing/components/plus-plan";
import { PreviewAmount, PreviewList, PreviewRow } from "@/features/billing/components/preview-list";
import type { Offer } from "@/features/billing/offer";
import { BoxCode } from "@/features/tax-form/components/fields/labels";
import { type DeclarationLine } from "@/features/tax-form/declaration-lines";

import { EmptyDeclaration } from "./empty-declaration";

const SHOWN_LINES = 3;
/** Always as many rows, so that the list is as tall as the offer beside it. */
const TOTAL_ROWS = 10;
const BLURRED_LABELS = [
  "Salaires et pensions",
  "Heures supplémentaires",
  "Intérêts et dividendes",
  "Loyers reçus",
  "Épargne retraite",
  "Dons aux associations",
  "Emploi à domicile",
  "Garde d’enfants",
  "Prélèvement à la source",
];

function describeHidden(count: number) {
  if (count === 0) return "Les prochaines cases que vous remplirez";
  return count === 1 ? "Et une autre case" : `Et ${count} autres cases`;
}

/** Without Plus: the first boxes, and how many are left. */
export function DeclarationPreview({ lines, offer }: { lines: DeclarationLine[]; offer: Offer }) {
  const shownLines = lines.slice(0, SHOWN_LINES);
  return (
    <WorkspaceColumns>
      <div>
        {lines.length === 0 && <EmptyDeclaration />}
        <PreviewList>
          {shownLines.map(({ code, heading, value }) => (
            <PreviewRow
              key={code}
              label={
                <>
                  <BoxCode code={code} />
                  {heading}
                </>
              }
            >
              <PreviewAmount>{value}</PreviewAmount>
            </PreviewRow>
          ))}
          <PreviewRow label={describeHidden(lines.length - shownLines.length)}>
            <PlusOnly />
          </PreviewRow>
          <BlurredRows labels={BLURRED_LABELS.slice(0, TOTAL_ROWS - shownLines.length - 1)} />
        </PreviewList>
      </div>
      <PlusPlan title="Déclarez avec Plus" offer={offer}>
        <CheckoutButton discount={offer.earlySupporter?.discount} />
      </PlusPlan>
    </WorkspaceColumns>
  );
}
