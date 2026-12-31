import { useEffect, useState } from "react";

import { Icon } from "@/components/ui/icon";
import { PanelNote } from "@/components/ui/panel-text";
import { ExternalLink, TextLink } from "@/components/ui/text-link";
import { simplifiedFormUrl } from "@/config/official-simulator";
import { parseAmount, type Answers } from "@/features/tax-form/answers";
import { BoxCode } from "@/features/tax-form/components/fields/labels";
import { type DeclarationLine } from "@/features/tax-form/declaration-lines";
import { completeMission } from "@/features/tour/tour-progress";
import { useVault } from "@/features/vault/vault-context";
import { cn } from "@/lib/cn";

import { EmptyDeclaration } from "./empty-declaration";

/** Answers the official form has no box for. */
const UNOFFICIAL_BOXES = ["otherIncome", "otherReductions", "otherCredits"] as const;
const LINES_WITHOUT_PLUS = 3;
const COPIED_MS = 2000;
const LINE = "flex min-h-14 w-full items-center gap-3 px-2 py-2.5 text-left";

/** The boxes to copy on the official simulator. Without Plus: the first ones, and how many are left. */
export function DeclarationList({
  lines,
  answers,
  hasPlus,
}: {
  lines: DeclarationLine[];
  answers: Answers;
  hasPlus: boolean;
}) {
  if (lines.length === 0) return <EmptyDeclaration />;
  const shownLines = hasPlus ? lines : lines.slice(0, LINES_WITHOUT_PLUS);
  const hiddenCount = lines.length - shownLines.length;
  const hasUnofficialAmounts = UNOFFICIAL_BOXES.some((code) => parseAmount(answers[code]) > 0);
  return (
    <div>
      <ul className="border-t border-rule">
        {shownLines.map((line, index) => (
          <li
            key={line.code}
            className="border-b border-line"
            data-tour={index === 0 ? "declaration" : undefined}
          >
            <Line line={line} />
          </li>
        ))}
        {hiddenCount > 0 && (
          <li className={`${LINE} border-b border-line`}>
            <span className="min-w-8">
              <Icon name="security" className="size-5 text-copper" />
            </span>
            Et {hiddenCount} autre{hiddenCount > 1 ? "s cases" : " case"}
            <TextLink href="/tarifs" className="ml-auto">
              Débloquer avec Plus
            </TextLink>
          </li>
        )}
      </ul>
      {hasPlus && (
        <p className="px-2 py-4">
          <ExternalLink href={simplifiedFormUrl(String(answers.taxYear))}>
            Ouvrir le simulateur officiel
          </ExternalLink>
        </p>
      )}
      {hasPlus && hasUnofficialAmounts && (
        <PanelNote>
          Les montants saisis hors formulaire (autres revenus, réductions ou crédits) n’ont pas de
          case ici : reportez-les dans celles qui leur correspondent.
        </PanelNote>
      )}
    </div>
  );
}

/** The whole line copies its amount. */
function Line({ line: { code, value, heading } }: { line: DeclarationLine }) {
  const { userId } = useVault();
  const [isCopied, setCopied] = useState(false);
  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [isCopied]);
  const content = (
    <>
      <BoxCode code={code} className="mr-0" />
      <span>{heading}</span>
      <span className="ml-auto numeral text-xl font-medium whitespace-nowrap">{value}</span>
    </>
  );
  // A box to tick has nothing to copy
  if (value === "cochée") return <div className={`${LINE} pr-10`}>{content}</div>;
  return (
    <button
      type="button"
      className={`${LINE} cursor-pointer transition-colors duration-150 hover:bg-accent-wash`}
      onClick={() =>
        void navigator.clipboard?.writeText(value).then(
          () => {
            setCopied(true);
            completeMission(userId, "declaration");
          },
          () => setCopied(false),
        )
      }
    >
      {content}
      <CopyIcon isCopied={isCopied} />
      <span className="sr-only" aria-live="polite">
        {isCopied ? "Copié" : "Copier"}
      </span>
    </button>
  );
}

const COPY =
  "M6 5.5h6.5a1 1 0 0 1 1 1V13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1M11 5.5V3a1 1 0 0 0-1-1H3.5a1 1 0 0 0-1 1v6.5a1 1 0 0 0 1 1H5";
const TICK = "m3 8.5 3.2 3.2L13 4.8";

/** One drawing fades into the other. */
const CopyIcon = ({ isCopied }: { isCopied: boolean }) => (
  <svg
    viewBox="0 0 16 16"
    className="size-5 flex-none fill-none stroke-[1.4] *:transition-opacity *:duration-300"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d={COPY} className={cn("stroke-muted", isCopied && "opacity-0")} />
    <path d={TICK} className={cn("stroke-favorable", !isCopied && "opacity-0")} />
  </svg>
);
