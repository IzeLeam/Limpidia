import Link from "next/link";
import { PARAMETRES } from "@/lib/fiscal/config";
import { eur, type Resultat } from "@/lib/fiscal/formulaire";

// Sous le résultat : ce que le calcul ne couvre pas, et pourquoi le simulateur officiel peut différer
export function Reperes({ r, className }: { r: Resultat; className: string }) {
  const p = PARAMETRES[r.millesime as unknown as keyof typeof PARAMETRES];
  const seuil = p.seuilHautsRevenus * (r.couple ? 2 : 1);
  return (
    <>
      {r.rfr > seuil && (
        <p className={className} role="status"><strong>Votre impôt réel sera plus élevé.</strong> Votre revenu fiscal de référence dépasse {eur(seuil)} : une contribution sur les hauts revenus s’y ajoute, et nous ne la calculons pas.</p>
      )}
      <p className={className}>
        Estimation avec les règles de {r.millesime}. {"officielEnRetard" in p && p.officielEnRetard && "Le simulateur des impôts utilise encore celles de 2026 et peut afficher un autre montant. "}
        <Link href="/comment-on-calcule" className="lien">Comment on calcule</Link>
      </p>
    </>
  );
}
