import { useState } from "react";

import { ResultPanel, WorkspaceColumns } from "@/components/layout/workspace";
import { ButtonLink } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { HeadlineFigure } from "@/components/ui/headline-figure";
import { InlineButton } from "@/components/ui/inline-button";
import { PanelNote } from "@/components/ui/panel-text";
import { simplifiedFormUrl } from "@/config/official-simulator";
import { parseAmount, type Answers } from "@/features/tax-form/answers";
import { BoxCode } from "@/features/tax-form/components/fields/labels";
import { type DeclarationLine } from "@/features/tax-form/declaration-lines";
import { cn } from "@/lib/cn";

/** Answers the official form has no box for. */
const UNOFFICIAL_BOXES = ["otherIncome", "otherReductions", "otherCredits"] as const;

/** The boxes to copy on the official simulator, ticked one by one. */
export function DeclarationChecklist({
  lines,
  answers,
}: {
  lines: DeclarationLine[];
  answers: Answers;
}) {
  const [copiedCodes, setCopiedCodes] = useState<string[]>([]);
  const hasUnofficialAmounts = UNOFFICIAL_BOXES.some((code) => parseAmount(answers[code]) > 0);

  const setCopied = (code: string, isCopied: boolean) =>
    setCopiedCodes((codes) =>
      isCopied ? [...codes, code] : codes.filter((copiedCode) => copiedCode !== code),
    );

  return (
    <WorkspaceColumns>
      <div>
        {lines.map((line, index) => (
          <div key={line.code}>
            {line.heading !== lines[index - 1]?.heading && (
              <h2 className={cn("mb-2 heading text-2xl", index > 0 && "mt-8")}>{line.heading}</h2>
            )}
            <ChecklistLine
              line={line}
              isCopied={copiedCodes.includes(line.code)}
              onToggle={(isCopied) => setCopied(line.code, isCopied)}
            />
          </div>
        ))}
        {hasUnofficialAmounts && (
          <PanelNote>
            Les montants saisis hors formulaire (autres revenus, réductions ou crédits) n’ont pas de
            case ici : reportez-les dans celles qui leur correspondent.
          </PanelNote>
        )}
      </div>
      <ResultPanel label="Avancement">
        <HeadlineFigure
          figure={`${copiedCodes.length} / ${lines.length}`}
          caption={copiedCodes.length > 1 ? "cases reportées" : "case reportée"}
        />
        <p className="mt-5">Reportez chaque case sur le simulateur officiel, puis cochez-la ici.</p>
        <ButtonLink
          href={simplifiedFormUrl(String(answers.taxYear))}
          target="_blank"
          rel="noreferrer"
          className="mt-5"
        >
          Ouvrir le simulateur officiel
        </ButtonLink>
      </ResultPanel>
    </WorkspaceColumns>
  );
}

function ChecklistLine({
  line: { code, value },
  isCopied,
  onToggle,
}: {
  line: DeclarationLine;
  isCopied: boolean;
  onToggle: (isCopied: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-center gap-3 border-b border-line py-2">
      <Checkbox checked={isCopied} onChange={(event) => onToggle(event.target.checked)} />
      <BoxCode code={code} />
      <span className="ml-auto numeral text-lg">{value}</span>
      {value !== "cochée" && (
        <InlineButton
          aria-label={`Copier le montant de la case ${code}`}
          onClick={(event) => {
            // Inside the label: copying must not tick the line
            event.preventDefault();
            void navigator.clipboard?.writeText(value);
          }}
        >
          Copier
        </InlineButton>
      )}
    </label>
  );
}
