"use client";
import Link from "next/link";
import { useMemo, useState } from "react";

import type { Offer } from "@/features/billing/billing";
import { CheckoutButton } from "@/features/billing/components/checkout-button";
import { BlurredRows, PlusOnly } from "@/features/billing/components/plus-only";
import { PlusPlan } from "@/features/billing/components/plus-plan";
import { parseAmount, type Answers } from "@/features/tax-form/answers";
import { declarationLines, type DeclarationLine } from "@/features/tax-form/declaration-lines";
import { sanitizeAnswers } from "@/features/tax-form/stored-answers";
import { validateAnswers } from "@/features/tax-form/validation";
import { useDecrypted } from "@/features/vault/components/vault-gate";
import { taxFileContext, decrypt } from "@/features/vault/crypto";

import { OfficialSimulatorForm } from "./official-simulator-form";

// Le dossier chiffré passé par la page serveur, ouvert dans le navigateur
export function EncryptedDeclaration({
  ciphertext,
  offer,
  admin,
}: {
  ciphertext: string | null;
  offer: Offer;
  admin: boolean;
}) {
  const isOpen = useDecrypted(ciphertext, async (dek, userId) => ({
    s: ciphertext ? sanitizeAnswers(await decrypt(dek, ciphertext, taxFileContext(userId))) : null,
  }));
  return isOpen ? (
    <>
      <DeclarationChecklist s={isOpen.s} offer={offer} />
      {admin && isOpen.s && <OfficialSimulatorForm s={isOpen.s} />}
    </>
  ) : null;
}

const PREVIEW = 3;
// The locked list always has this many rows, as tall as the offer beside it
const PREVIEW_ROWS = 10;
const FILLER = [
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

function DeclarationChecklist({ s, offer }: { s: Answers | null; offer: Offer }) {
  const rows = useMemo(() => (s ? declarationLines(s, validateAnswers(s).disabledBoxes) : []), [s]);
  const [doneCodes, setFaites] = useState<string[]>([]);
  const withoutBox =
    !!s && ["otherIncome", "otherReductions", "otherCredits"].some((k) => parseAmount(s[k]) > 0);
  const empty = (
    <p className="vide">
      Aucune case remplie pour l’instant.{" "}
      <Link href="/dossier" className="text-link">
        Remplir mon dossier
      </Link>
    </p>
  );

  if (!offer.hasAccess) {
    const shown = rows.slice(0, PREVIEW);
    const reste = rows.length - shown.length;
    return (
      <div className="mise-en-page">
        <div>
          {rows.length === 0 && empty}
          <ul className="lignes-apercu">
            {shown.map((l) => (
              <li key={l.code}>
                <span>
                  <span className="code">{l.code}</span>
                  {l.heading}
                </span>
                <span className="numeral">{l.value}</span>
              </li>
            ))}
            <li>
              <span>
                {reste > 1
                  ? `Et ${reste} autres cases`
                  : reste
                    ? "Et une autre case"
                    : "Les prochaines cases que vous remplirez"}
              </span>
              <PlusOnly />
            </li>
            <BlurredRows labels={FILLER.slice(0, PREVIEW_ROWS - shown.length - 1)} />
          </ul>
        </div>
        <PlusPlan title="Déclarez avec Plus" offer={offer}>
          <CheckoutButton discount={offer.earlySupporter?.discount} />
        </PlusPlan>
      </div>
    );
  }

  if (rows.length === 0) return empty;
  return (
    <div className="mise-en-page">
      <div>
        {rows.map((l, i) => (
          <div key={l.code}>
            {l.heading !== rows[i - 1]?.heading && (
              <h2 className={`mb-2 heading text-[22px] ${i ? "mt-8" : ""}`}>{l.heading}</h2>
            )}
            <BoxRow
              l={l}
              faite={doneCodes.includes(l.code)}
              toggleItem={(oui) =>
                setFaites((f) => (oui ? [...f, l.code] : f.filter((c) => c !== l.code)))
              }
            />
          </div>
        ))}
        {withoutBox && (
          <p className="mention">
            Les montants saisis hors formulaire (autres revenus, réductions ou crédits) n’ont pas de
            case ici : reportez-les dans celles qui leur correspondent.
          </p>
        )}
      </div>
      <section className="releve" aria-label="Avancement">
        <div className="chapeau" aria-live="polite">
          <div className="net">
            {doneCodes.length} / {rows.length}
          </div>
          <div className="etiquette">
            {doneCodes.length > 1 ? "cases reportées" : "case reportée"}
          </div>
        </div>
        <p className="mt-5">Vérifiez les montants déjà pré-remplis, saisissez les autres.</p>
        <a href="https://www.impots.gouv.fr/" target="_blank" rel="noreferrer" className="btn mt-5">
          Ouvrir impots.gouv.fr
        </a>
      </section>
    </div>
  );
}

function BoxRow({
  l,
  faite,
  toggleItem,
}: {
  l: DeclarationLine;
  faite: boolean;
  toggleItem: (oui: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-center gap-3 border-b border-line py-2">
      <input
        type="checkbox"
        className="size-[17px] accent-primary"
        checked={faite}
        onChange={(e) => toggleItem(e.target.checked)}
      />
      <span className="code">{l.code}</span>
      <span className="ml-auto numeral text-[18px]">{l.value}</span>
      {l.value !== "cochée" && (
        <button
          type="button"
          className="retablir"
          aria-label={`Copier le montant de la case ${l.code}`}
          onClick={(e) => {
            e.preventDefault();
            navigator.clipboard?.writeText(l.value);
          }}
        >
          Copier
        </button>
      )}
    </label>
  );
}
