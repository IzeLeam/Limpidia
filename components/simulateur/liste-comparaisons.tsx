"use client";
import Link from "next/link";
import { MAX_COMPARAISONS } from "@/lib/limites";
import { ecarts, eur, nettoyer, nettoyerPartiel, valider, vierge, type Saisie } from "@/lib/fiscal/formulaire";
import { contexteComparaison, contexteDossier, dechiffrer } from "@/lib/coffre";
import { useDechiffre } from "@/components/coffre";
import { Verrou } from "@/components/verrou";
import { NouvelleComparaison } from "./nouvelle-comparaison";
import { ecartTotal, signe } from "./resultat";

// Dossier et comparaisons chiffrés passés par la page serveur : ouverts et calculés dans le navigateur
export function ListeComparaisons({ dossier, comparaisons, acces }: { dossier: string | null; comparaisons: { id: string; donnees: string }[]; acces: boolean }) {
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
        <p className="mt-4 text-[15px]">
          Votre dossier est encore vide : <Link href="/dossier" className="lien">remplissez-le d&apos;abord</Link>.
        </p>
      )}

      <div className="mt-10 border-t border-rule pt-8">
        {!acces
          ? <Verrou>Créer une comparaison demande de débloquer la saison. Votre dossier et son calcul restent gratuits.</Verrou>
          : comparaisons.length < MAX_COMPARAISONS
          ? <NouvelleComparaison suggestions={comparaisons.length === 0} />
          : <p className="text-sm text-muted">Limite de {MAX_COMPARAISONS} comparaisons atteinte : supprimez-en une pour en créer d&apos;autres.</p>}
      </div>

      {lignes.length > 0 && (
        <div className="mt-12 overflow-x-auto">
          <table className="liste-comparaisons">
            <thead>
              <tr>
                <th>Comparaison</th>
                <th className="m">Cases modifiées</th>
                <th className="m">Impôt et prélèvements sociaux</th>
                <th className="m">Écart avec le dossier</th>
              </tr>
            </thead>
            <tbody>
              {resultatBase && (
                <tr>
                  <td className="sous">Dossier</td>
                  <td className="m">—</td>
                  <td className="m">{eur(resultatBase.impotNet + resultatBase.prelevementsSociaux)}</td>
                  <td className="m">—</td>
                </tr>
              )}
              {lignes.map((l) => (
                <tr key={l.id}>
                  <td><Link href={`/comparaisons/${l.id}`} className="lien">{l.nom}</Link></td>
                  <td className="m">{l.modifiees}</td>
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
