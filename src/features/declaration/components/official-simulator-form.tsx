import { parseAmount, type Answers } from "@/features/tax-form/answers";
import { officialFields } from "@/features/tax-form/declaration-lines";
import { validateAnswers } from "@/features/tax-form/validation";
import { formatEuros } from "@/lib/format";

// Essai réservé à l'administrateur : le navigateur envoie les cases au simulateur officiel, qui répond dans un nouvel
// onglet. Rien ne passe par notre serveur, et le site officiel n'est appelé que sur un clic.
export function OfficialSimulatorForm({ s }: { s: Answers }) {
  const { disabledBoxes, result: r, p } = validateAnswers(s);
  const r2026 =
    r && "officialSiteBehind" in p && p.officialSiteBehind
      ? validateAnswers({ ...s, taxYear: "2026" }).result
      : null;
  const birthYears = ["0DA", "0DB"].every((k) => disabledBoxes.has(k) || parseAmount(s[k]) > 0);
  return (
    <section className="mt-12 border-t border-line pt-6">
      <h2 className="heading text-[22px]">Comparer au simulateur officiel</h2>
      {!r ? (
        <p className="mt-2 text-muted">Corrigez d’abord les cases en erreur dans le dossier.</p>
      ) : !birthYears ? (
        <p className="mt-2 text-muted">
          Le site officiel exige l’année de naissance de chaque déclarant (0DA, 0DB). Ajoutez-la au
          dossier.
        </p>
      ) : (
        <form
          method="post"
          target="_blank"
          action={`https://simulateur-ir-ifi.impots.gouv.fr/cgi-bin/calc-${r.taxYear}.cgi`}
        >
          {officialFields(s, disabledBoxes).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
          <p className="mt-2">
            Chez nous : impôt {formatEuros(r.netTax)},{" "}
            {r.balance >= 0
              ? `reste à payer ${formatEuros(r.balance)}`
              : `remboursement ${formatEuros(-r.balance)}`}
            .
          </p>
          {r2026 && (
            <p className="mt-2">
              Le site officiel applique encore les règles de 2026. Il devrait donc afficher un impôt
              de <strong>{formatEuros(r2026.netTax - parseAmount(s["2CK"]))}</strong>.
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            <button name="simplifie" value="1" className="btn">
              Modèle simplifié
            </button>
            <button className="btn">Modèle complet</button>
          </div>
          <p className="mention">
            Vos montants partent sur le site des impôts, sans votre nom ni votre e-mail.
          </p>
        </form>
      )}
    </section>
  );
}
