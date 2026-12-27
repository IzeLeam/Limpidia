"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";

import { AutosaveIndicator, useAutosave } from "@/components/autosave";
import { NAME_MAX_LENGTH } from "@/config/limits";
import { readStoredScenario } from "@/features/scenarios/stored-scenario";
import {
  changedAnswers,
  blankAnswers,
  type Answers,
  type AnswerValue,
} from "@/features/tax-form/answers";
import { TaxForm } from "@/features/tax-form/components/tax-form";
import { sanitizeAnswers } from "@/features/tax-form/stored-answers";
import { validateAnswers } from "@/features/tax-form/validation";
import {
  Detail,
  ScenarioTable,
  totalDifference,
  formatSigned,
} from "@/features/tax-statement/components/statement";
import { useVault, useDecrypted } from "@/features/vault/components/vault-gate";
import { encrypt, scenarioContext, taxFileContext, decrypt } from "@/features/vault/crypto";
import { formatEuros } from "@/lib/format";

const text = (v: AnswerValue | undefined) =>
  typeof v === "boolean" ? (v ? "cochée" : "non cochée") : v?.trim() ? v : "vide";

// Dossier et comparaison chiffrés passés par la page serveur, ouverts dans le navigateur
export function EncryptedScenario({
  id,
  taxFile,
  ciphertext,
}: {
  id: string;
  taxFile: string | null;
  ciphertext: string;
}) {
  const opened = useDecrypted(`${taxFile}|${ciphertext}`, async (dek, userId) => {
    const stored = readStoredScenario(await decrypt(dek, ciphertext, scenarioContext(userId, id)));
    const base = taxFile
      ? sanitizeAnswers(await decrypt(dek, taxFile, taxFileContext(userId)))
      : blankAnswers();
    return { base, ...stored };
  });
  return opened ? (
    <ScenarioEditor
      id={id}
      initialName={opened.name}
      base={opened.base}
      initialChanges={opened.changes}
    />
  ) : null;
}

function ScenarioEditor({
  id,
  initialName,
  base,
  initialChanges,
}: {
  id: string;
  initialName: string;
  base: Answers;
  initialChanges: Answers;
}) {
  const router = useRouter();
  const { dek, userId } = useVault();
  const [name, setNom] = useState(initialName);
  // Seules les cases qui diffèrent du dossier sont gardées : revenir à la valeur du dossier efface la modification.
  const [changes, setModifications] = useState(() =>
    changedAnswers(base, { ...base, ...initialChanges }),
  );
  const values = useMemo(() => ({ ...base, ...changes }), [base, changes]);
  const validationBase = useMemo(() => validateAnswers(base), [base]);
  const validation = useMemo(() => validateAnswers(values), [values]);
  const onChange = useCallback(
    (code: string, v: AnswerValue) =>
      setModifications((m) => {
        const reste = { ...m };
        delete reste[code];
        return base[code] === v ? reste : { ...reste, [code]: v };
      }),
    [base],
  );
  const { status, error } = useAutosave(
    `/api/scenarios/${id}`,
    "PATCH",
    { name, changes },
    async (c) => ({
      // nom vidé : on garde le précédent
      ciphertext: await encrypt(
        dek,
        { name: c.name.trim().slice(0, NAME_MAX_LENGTH) || initialName, changes: c.changes },
        scenarioContext(userId, id),
      ),
    }),
  );
  const [deleteError, setSuppression] = useState("");

  async function remove() {
    if (!confirm(`Supprimer la comparaison « ${name || initialName} » ?`)) return;
    const rep = await fetch(`/api/scenarios/${id}`, { method: "DELETE" }).catch(() => null);
    if (!rep?.ok) return setSuppression("Suppression impossible. Réessayez.");
    router.push("/comparaisons");
    router.refresh();
  }

  const codes = Object.keys(changes);
  const rBase = validationBase.result;
  const rVariante = validation.result;
  const difference = rBase && rVariante ? Math.round(totalDifference(rBase, rVariante)) : 0;
  const amount = difference === 0 ? formatEuros(0) : formatSigned(difference);

  return (
    <div className="simu">
      <Link href="/comparaisons" className="retour">
        <svg viewBox="0 0 12 12" aria-hidden>
          <path d="M7.5 2.5 4 6l3.5 3.5" />
        </svg>
        Comparaisons
      </Link>
      <div className="mt-4 mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="w-full max-w-3xl">
          <label htmlFor="nom-comparaison" className="sr-only">
            Nom de la comparaison
          </label>
          <input
            id="nom-comparaison"
            value={name}
            maxLength={NAME_MAX_LENGTH}
            onChange={(e) => setNom(e.target.value)}
            className="titre-editable"
          />
        </div>
        <div className="flex items-center gap-5">
          <AutosaveIndicator status={status} error={error} />
          <button type="button" className="btn btn-quiet px-3 text-danger" onClick={remove}>
            Supprimer
          </button>
        </div>
        {deleteError && (
          <p role="alert" className="w-full text-sm text-danger">
            {deleteError}
          </p>
        )}
      </div>

      <div className="mise-en-page">
        <aside>
          <TaxForm values={values} onChange={onChange} validation={validation} base={base} />
        </aside>
        <section className="releve" id="releve" aria-label="Comparaison">
          {codes.length === 0 ? (
            <p className="vide">Aucune case modifiée : la comparaison est identique au dossier.</p>
          ) : !rBase ? (
            <p className="vide">Le dossier contient des erreurs : corrigez-le d&apos;abord.</p>
          ) : !rVariante ? (
            <p className="vide">Le calcul reprendra une fois les champs signalés corrigés.</p>
          ) : (
            <>
              <div className="chapeau" aria-live="polite">
                <div
                  className={`net ${difference < 0 ? "favorable" : difference > 0 ? "defavorable" : ""}`}
                >
                  {amount}
                </div>
                <div className="etiquette">par rapport au dossier</div>
              </div>
              <ScenarioTable base={rBase} variant={rVariante} />
            </>
          )}

          {codes.length > 0 && (
            <>
              <h2>Cases modifiées</h2>
              <table>
                <tbody>
                  {codes.map((code) => (
                    <tr key={code}>
                      <td>
                        <span className="code">{code}</span>
                      </td>
                      <td className="m">
                        {text(base[code])} → {text(changes[code])}
                      </td>
                      <td className="m">
                        <button
                          type="button"
                          className="retablir"
                          onClick={() => onChange(code, base[code])}
                        >
                          Rétablir
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {rVariante && codes.length > 0 && (
            <details className="releve-complet">
              <summary>Détail du calcul</summary>
              <Detail r={rVariante} s={values} />
            </details>
          )}
        </section>
      </div>

      {/* Small screens: the gap stays in view while typing, as in the tax file */}
      {rBase && rVariante && codes.length > 0 && (
        <a href="#releve" className="barre-impot">
          <span>Écart avec le dossier</span>
          <strong className="numeral">{amount}</strong>
          <span className="voir">Relevé</span>
        </a>
      )}
    </div>
  );
}
