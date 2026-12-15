import Link from "next/link";
import { requireSession } from "@/lib/session";
import { MAX_COMPARAISONS, lireDossier, listerComparaisons } from "@/lib/dossiers";
import { ecarts, eur, saison, valider } from "@/lib/fiscal/formulaire";
import { SiteHeader } from "@/components/site-header";
import { NouvelleComparaison } from "@/components/simulateur/nouvelle-comparaison";
import { Saisons } from "@/components/simulateur/formulaire";
import { ecartTotal } from "@/components/simulateur/resultat";

export const metadata = { title: "Comparaisons" };

const signe = (x: number) => (Math.round(x) === 0 ? "=" : x > 0 ? `+ ${eur(x)}` : `− ${eur(-x)}`);

export default async function PageComparaisons({ searchParams }: PageProps<"/comparaisons">) {
  const { user } = await requireSession();
  const annee = saison((await searchParams).saison);
  const [{ saisie: base, vide }, comparaisons] = await Promise.all([lireDossier(user.id, annee), listerComparaisons(user.id, annee)]);
  const resultatBase = valider(base).resultat;
  const lignes = comparaisons.map((c) => {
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
      <SiteHeader user={user} />
      <main className="simu cadre flex-1 pt-6 pb-24">
        <h1 className="titre text-[clamp(2.25rem,3.4vw,3rem)]">Comparaisons</h1>
        <Saisons annee={annee} chemin="/comparaisons" />
        <p className="mt-3 max-w-[72ch] text-[17px] text-muted">
          Des variantes de votre dossier, chiffrées ligne par ligne. Le dossier, lui, ne change jamais.
        </p>
        {vide && (
          <p className="mt-4 text-[15px]">
            Votre dossier est encore vide : <Link href={`/dossier?saison=${annee}`} className="lien">remplissez-le d&apos;abord</Link>.
          </p>
        )}

        <div className="mt-10 border-t border-rule pt-8">
          {comparaisons.length < MAX_COMPARAISONS
            ? <NouvelleComparaison annee={annee} suggestions={comparaisons.length === 0} />
            : <p className="text-sm text-muted">Limite de {MAX_COMPARAISONS} comparaisons atteinte pour cette année : supprimez-en une pour en créer d&apos;autres.</p>}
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
      </main>
    </>
  );
}
