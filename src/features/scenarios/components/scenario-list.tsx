"use client";
import Link from "next/link";

import { MAX_SCENARIOS } from "@/config/limits";
import type { Offer } from "@/features/billing/billing";
import { CheckoutButton } from "@/features/billing/components/checkout-button";
import { BlurredRows, PlusOnly } from "@/features/billing/components/plus-only";
import { PlusPlan } from "@/features/billing/components/plus-plan";
import { previewIdeas } from "@/features/scenarios/ideas";
import { readStoredScenario } from "@/features/scenarios/stored-scenario";
import { changedAnswers, blankAnswers, type Answers } from "@/features/tax-form/answers";
import { sanitizeAnswers } from "@/features/tax-form/stored-answers";
import { validateAnswers } from "@/features/tax-form/validation";
import { totalDifference, formatSigned } from "@/features/tax-statement/components/statement";
import { useDecrypted } from "@/features/vault/components/vault-gate";
import { scenarioContext, taxFileContext, decrypt } from "@/features/vault/crypto";
import { formatEuros } from "@/lib/format";

import { NewScenarioForm } from "./new-scenario-form";

// Dossier et comparaisons chiffrés passés par la page serveur : ouverts et calculés dans le navigateur
export function ScenarioList({
  taxFile,
  scenarios,
  offer,
}: {
  taxFile: string | null;
  scenarios: { id: string; ciphertext: string }[];
  offer: Offer;
}) {
  const openedList = useDecrypted(scenarios, async (dek, userId) => {
    const base = taxFile
      ? sanitizeAnswers(await decrypt(dek, taxFile, taxFileContext(userId)))
      : blankAnswers();
    const list = await Promise.all(
      scenarios.map(async (c) => {
        return {
          id: c.id,
          ...readStoredScenario(await decrypt(dek, c.ciphertext, scenarioContext(userId, c.id))),
        };
      }),
    );
    return { base, list };
  });
  if (!openedList) return null;
  const { base } = openedList;
  const baseResult = validateAnswers(base).result;
  const rows = openedList.list.map((c) => {
    const values = { ...base, ...c.changes };
    const r = validateAnswers(values).result;
    return {
      ...c,
      changedCount: Object.keys(changedAnswers(base, values)).length,
      total: r ? r.netTax + r.socialLevies : null,
      difference: r && baseResult ? Math.round(totalDifference(baseResult, r)) : null,
    };
  });

  return (
    <>
      {!taxFile && (
        <p className="mb-6 text-[17px]">
          Votre dossier est encore vide :{" "}
          <Link href="/dossier" className="text-link">
            remplissez-le d&apos;abord
          </Link>
          .
        </p>
      )}

      {!offer.hasAccess ? (
        <div className="mise-en-page">
          <Preview base={base} />
          <PlusPlan title="Comparez avec Plus" offer={offer}>
            <CheckoutButton discount={offer.earlySupporter?.discount} />
          </PlusPlan>
        </div>
      ) : (
        <div className="border-t border-rule pt-8">
          {scenarios.length < MAX_SCENARIOS ? (
            <NewScenarioForm suggestions={scenarios.length === 0} />
          ) : (
            <p className="text-sm text-muted">
              Limite de {MAX_SCENARIOS} comparaisons atteinte : supprimez-en une pour en créer
              d&apos;autres.
            </p>
          )}
        </div>
      )}

      {rows.length > 0 && (
        <div className="mt-12 overflow-x-auto">
          <table className="liste-comparaisons">
            <thead>
              <tr>
                <th>Comparaison</th>
                <th className="m max-sm:hidden">Cases modifiées</th>
                <th className="m">Impôt et prélèvements sociaux</th>
                <th className="m">Écart avec le dossier</th>
              </tr>
            </thead>
            <tbody>
              {baseResult && (
                <tr>
                  <td className="sous">Dossier</td>
                  <td className="m max-sm:hidden">—</td>
                  <td className="m">{formatEuros(baseResult.netTax + baseResult.socialLevies)}</td>
                  <td className="m">—</td>
                </tr>
              )}
              {rows.map((l) => (
                <tr key={l.id}>
                  <td>
                    <Link href={`/comparaisons/${l.id}`} className="text-link">
                      {l.name}
                    </Link>
                  </td>
                  <td className="m max-sm:hidden">{l.changedCount}</td>
                  <td className="m">{l.total === null ? "à corriger" : formatEuros(l.total)}</td>
                  <td
                    className={`m ${l.difference === null || l.difference === 0 ? "" : l.difference < 0 ? "favorable" : "defavorable"}`}
                  >
                    {l.difference === null ? "—" : formatSigned(l.difference)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

// Other changes a comparison can hold, blurred below the priced ideas
const MORE_IDEAS = [
  "Se marier ou se pacser",
  "Accueillir un enfant",
  "Déclarer ses frais réels",
  "Louer un logement vide",
  "Faire garder son enfant",
  "Verser une pension alimentaire",
];

// Sans Plus : une idée chiffrée pour de vrai sur le dossier du membre, les autres réservées
function Preview({ base }: { base: Answers }) {
  return (
    <section aria-labelledby="et-si">
      <h2 id="et-si" className="mb-3 heading text-[22px]">
        Et si, sur votre dossier…
      </h2>
      <ul className="lignes-apercu">
        {previewIdeas(base).map((i) => (
          <li key={i.label}>
            <span>{i.label}</span>
            {i.effect === null ? (
              <PlusOnly />
            ) : (
              <span className={`numeral ${i.effect < 0 ? "favorable" : "defavorable"}`}>
                {formatSigned(i.effect)} d’impôt
              </span>
            )}
          </li>
        ))}
        <BlurredRows labels={MORE_IDEAS} />
      </ul>
    </section>
  );
}
