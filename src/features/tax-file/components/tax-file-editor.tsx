"use client";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";

import { AutosaveIndicator, useAutosave } from "@/components/autosave";
import { PageHeader } from "@/components/layout/page-header";
import { Icon } from "@/components/ui/icon";
import { Guide } from "@/features/guide/components/guide";
import { readGuideProgress, saveGuideProgress } from "@/features/guide/guide-progress";
import { blankAnswers, type Answers, type AnswerValue } from "@/features/tax-form/answers";
import { TaxForm } from "@/features/tax-form/components/tax-form";
import { sanitizeAnswers } from "@/features/tax-form/stored-answers";
import { validateAnswers } from "@/features/tax-form/validation";
import { Statement } from "@/features/tax-statement/components/statement";
import { useVault, useDecrypted } from "@/features/vault/components/vault-gate";
import { encrypt, taxFileContext, decrypt } from "@/features/vault/crypto";
import { formatEuros } from "@/lib/format";

// Le dossier chiffré passé par la page serveur, ouvert dans le navigateur (null : rien d'enregistré)
export function EncryptedTaxFile({ ciphertext }: { ciphertext: string | null }) {
  // nettoyer : un dossier enregistré avant l'ajout d'une case la reçoit à sa valeur par défaut
  const initial = useDecrypted(ciphertext, async (dek, userId) =>
    ciphertext
      ? sanitizeAnswers(await decrypt(dek, ciphertext, taxFileContext(userId)))
      : blankAnswers(),
  );
  return initial ? <TaxFileEditor initial={initial} isNew={!ciphertext} /> : null;
}

function TaxFileEditor({ initial, isNew }: { initial: Answers; isNew: boolean }) {
  const { dek, userId } = useVault();
  const [values, setValeurs] = useState(initial);
  const validation = useMemo(() => validateAnswers(values), [values]);
  const onChange = useCallback(
    (code: string, v: AnswerValue) => setValeurs((s) => ({ ...s, [code]: v })),
    [],
  );
  const { status, error } = useAutosave("/api/tax-file", "PUT", values, async (v) => ({
    ciphertext: await encrypt(dek, v, taxFileContext(userId)),
  }));
  // Le guide s'ouvre seul sur un dossier jamais rempli, et se rouvre là où il en était s'il n'a pas été fermé
  const [guide, setGuide] = useState(() => readGuideProgress(userId)?.isOpen ?? isNew);
  const openGuide = (isOpen: boolean) => {
    saveGuideProgress(userId, isOpen);
    setGuide(isOpen);
    scrollTo({ top: 0 });
  };

  if (guide) {
    return (
      <Guide
        answers={values}
        onAnswersChange={setValeurs}
        validation={validation}
        userId={userId}
        statusIndicator={<AutosaveIndicator status={status} error={error} />}
        onClose={() => openGuide(false)}
      />
    );
  }
  return (
    <div className="simu">
      <PageHeader title="Mon dossier">
        <AutosaveIndicator status={status} error={error} />
        <button type="button" className="btn" onClick={() => openGuide(true)}>
          Remplir avec le guide
        </button>
      </PageHeader>

      <div className="mise-en-page">
        <aside>
          <TaxForm values={values} onChange={onChange} validation={validation} />
        </aside>
        <section className="releve" id="releve" aria-label="Résultat">
          {validation.result ? (
            <Statement r={validation.result} s={values} />
          ) : (
            <p className="vide">Le calcul reprendra une fois les champs signalés corrigés.</p>
          )}
          <nav className="suite-dossier" aria-label="Et ensuite">
            <NextStep href="/comparaisons" icon="variants">
              Comparer une idée
            </NextStep>
            <NextStep href="/declaration" icon="taxFile">
              Reporter sur ma déclaration
            </NextStep>
          </nav>
        </section>
      </div>

      {/* Petits écrans : le relevé est sous le formulaire, l'impôt reste en vue pendant la saisie */}
      {validation.result && (
        <a href="#releve" className="barre-impot">
          <span>
            {validation.result.netTax < 0
              ? "Crédits restitués"
              : `Impôt ${validation.result.taxYear}`}
          </span>
          <strong className="numeral">{formatEuros(Math.abs(validation.result.netTax))}</strong>
          <span className="voir">Relevé</span>
        </a>
      )}
    </div>
  );
}

const NextStep = ({
  href,
  icon,
  children,
}: {
  href: string;
  icon: "variants" | "taxFile";
  children: string;
}) => (
  <Link href={href}>
    <Icon name={icon} className="size-5" />
    {children}
    <svg viewBox="0 0 12 12" aria-hidden>
      <path d="M4.5 2.5 8 6l-3.5 3.5" />
    </svg>
  </Link>
);
