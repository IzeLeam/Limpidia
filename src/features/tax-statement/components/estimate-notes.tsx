import Link from "next/link";
import { PARAMETRES } from "@/features/tax-engine/parameters";
import { eur, type Resultat } from "@/features/tax-form/model";

// Sous le résultat : les contributions sur les hauts revenus, et pourquoi le simulateur officiel peut différer
export function Reperes({ r, className }: { r: Resultat; className: string }) {
  const p = PARAMETRES[r.millesime as unknown as keyof typeof PARAMETRES];
  return (
    <>
      {r.cehr > 0 && (
        <p className={className} role="status">Ce montant comprend {eur(r.cehr + r.cdhr)} de contributions sur les hauts revenus. Si vos revenus ont bondi cette année, la somme réelle peut être plus faible : l’administration les compare aux deux années précédentes.</p>
      )}
      <p className={className}>
        Estimation avec les règles de {r.millesime}. {"officielEnRetard" in p && p.officielEnRetard && "Le simulateur des impôts utilise encore celles de 2026 et peut afficher un autre montant. "}
        <Link href="/comment-on-calcule" className="lien">Comment on calcule</Link>
      </p>
    </>
  );
}
