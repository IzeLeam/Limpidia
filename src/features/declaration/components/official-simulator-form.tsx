import { champsOfficiels, eur, lire, valider, type Saisie } from "@/features/tax-form/model";

// Essai réservé à l'administrateur : le navigateur envoie les cases au simulateur officiel, qui répond dans un nouvel
// onglet. Rien ne passe par notre serveur, et le site officiel n'est appelé que sur un clic.
export function EnvoiOfficiel({ s }: { s: Saisie }) {
  const { ignores, resultat: r, p } = valider(s);
  const r2026 = r && "officielEnRetard" in p && p.officielEnRetard ? valider({ ...s, annee: "2026" }).resultat : null;
  const naissances = ["0DA", "0DB"].every((k) => ignores.has(k) || lire(s[k]) > 0);
  return (
    <section className="mt-12 border-t border-line pt-6">
      <h2 className="titre text-[22px]">Comparer au simulateur officiel</h2>
      {!r ? <p className="mt-2 text-muted">Corrigez d’abord les cases en erreur dans le dossier.</p>
        : !naissances ? <p className="mt-2 text-muted">Le site officiel exige l’année de naissance de chaque déclarant (0DA, 0DB). Ajoutez-la au dossier.</p>
        : (
          <form method="post" target="_blank" action={`https://simulateur-ir-ifi.impots.gouv.fr/cgi-bin/calc-${r.millesime}.cgi`}>
            {champsOfficiels(s, ignores).map(([nom, valeur]) => <input key={nom} type="hidden" name={nom} value={valeur} />)}
            <p className="mt-2">Chez nous : impôt {eur(r.impotNet)}, {r.solde >= 0 ? `reste à payer ${eur(r.solde)}` : `remboursement ${eur(-r.solde)}`}.</p>
            {r2026 && <p className="mt-2">Le site officiel applique encore les règles de 2026. Il devrait donc afficher un impôt de <strong>{eur(r2026.impotNet - lire(s["2CK"]))}</strong>.</p>}
            <div className="mt-4 flex flex-wrap gap-3">
              <button name="simplifie" value="1" className="btn">Modèle simplifié</button>
              <button className="btn">Modèle complet</button>
            </div>
            <p className="mention">Vos montants partent sur le site des impôts, sans votre nom ni votre e-mail.</p>
          </form>
        )}
    </section>
  );
}
