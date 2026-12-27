"use client";
import Link from "next/link";
import { MAX_COMPARAISONS } from "@/config/limits";
import { ecarts, eur, nettoyer, nettoyerPartiel, valider, vierge, type Saisie } from "@/features/tax-form/model";
import { contexteComparaison, contexteDossier, dechiffrer } from "@/features/vault/crypto";
import { useDechiffre } from "@/features/vault/components/vault-gate";
import type { Offre } from "@/features/billing/billing";
import { apercuIdees } from "@/features/scenarios/ideas";
import { Acheter } from "@/features/billing/components/checkout-button";
import { FormulePlus } from "@/features/billing/components/plus-plan";
import { BlurredRows, Reserve } from "@/features/billing/components/plus-only";
import { NouvelleComparaison } from "./new-scenario-form";
import { ecartTotal, signe } from "@/features/tax-statement/components/statement";

// Dossier et comparaisons chiffrés passés par la page serveur : ouverts et calculés dans le navigateur
export function ListeComparaisons({ dossier, comparaisons, offre }: { dossier: string | null; comparaisons: { id: string; donnees: string }[]; offre: Offre }) {
  const ouvertes = useDechiffre(comparaisons, async (dek, userId) => {
    const base = dossier ? nettoyer(await dechiffrer(dek, dossier, contexteDossier(userId))) : vierge();
    const liste = await Promise.all(comparaisons.map(async (c) => {
      const d = await dechiffrer<{ nom: string; modifications: Saisie }>(dek, c.donnees, contexteComparaison(userId, c.id));
      return { id: c.id, nom: d.nom, modifications: nettoyerPartiel(d.modifications) };
    }));
    return { base, liste };
  });
  if (!ouvertes) return null;
  const { base } = ouvertes;
  const resultatBase = valider(base).resultat;
  const lignes = ouvertes.liste.map((c) => {
    const valeurs = { ...base, ...c.modifications };
    const r = valider(valeurs).resultat;
    return {
      ...c,
      modifiees: Object.keys(ecarts(base, valeurs)).length,
      total: r ? r.impotNet + r.prelevementsSociaux : null,
      ecart: r && resultatBase ? Math.round(ecartTotal(resultatBase, r)) : null,
    };
  });

  return (
    <>
      {!dossier && (
        <p className="mb-6 text-[17px]">
          Votre dossier est encore vide : <Link href="/dossier" className="lien">remplissez-le d&apos;abord</Link>.
        </p>
      )}

      {!offre.acces ? (
        <div className="mise-en-page">
          <Apercu base={base} />
          <FormulePlus titre="Comparez avec Plus" offre={offre}><Acheter remise={offre.soutien?.remise} /></FormulePlus>
        </div>
      ) : (
        <div className="border-t border-rule pt-8">
          {comparaisons.length < MAX_COMPARAISONS
            ? <NouvelleComparaison suggestions={comparaisons.length === 0} />
            : <p className="text-sm text-muted">Limite de {MAX_COMPARAISONS} comparaisons atteinte : supprimez-en une pour en créer d&apos;autres.</p>}
        </div>
      )}

      {lignes.length > 0 && (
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
              {resultatBase && (
                <tr>
                  <td className="sous">Dossier</td>
                  <td className="m max-sm:hidden">—</td>
                  <td className="m">{eur(resultatBase.impotNet + resultatBase.prelevementsSociaux)}</td>
                  <td className="m">—</td>
                </tr>
              )}
              {lignes.map((l) => (
                <tr key={l.id}>
                  <td><Link href={`/comparaisons/${l.id}`} className="lien">{l.nom}</Link></td>
                  <td className="m max-sm:hidden">{l.modifiees}</td>
                  <td className="m">{l.total === null ? "à corriger" : eur(l.total)}</td>
                  <td className={`m ${l.ecart === null || l.ecart === 0 ? "" : l.ecart < 0 ? "favorable" : "defavorable"}`}>
                    {l.ecart === null ? "—" : signe(l.ecart)}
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
const MORE_IDEAS = ["Se marier ou se pacser", "Accueillir un enfant", "Déclarer ses frais réels", "Louer un logement vide", "Faire garder son enfant", "Verser une pension alimentaire"];

// Sans Plus : une idée chiffrée pour de vrai sur le dossier du membre, les autres réservées
function Apercu({ base }: { base: Saisie }) {
  return (
    <section aria-labelledby="et-si">
      <h2 id="et-si" className="titre mb-3 text-[22px]">Et si, sur votre dossier…</h2>
      <ul className="lignes-apercu">
        {apercuIdees(base).map((i) => (
          <li key={i.libelle}>
            <span>{i.libelle}</span>
            {i.effet === null ? <Reserve /> : <span className={`chiffre ${i.effet < 0 ? "favorable" : "defavorable"}`}>{signe(i.effet)} d’impôt</span>}
          </li>
        ))}
        <BlurredRows labels={MORE_IDEAS} />
      </ul>
    </section>
  );
}
