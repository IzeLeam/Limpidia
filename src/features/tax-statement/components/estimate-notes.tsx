import Link from "next/link";

import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { TAX_PARAMETERS } from "@/features/tax-engine/parameters";
import { formatEuros } from "@/lib/format";

// Sous le résultat : les contributions sur les hauts revenus, et pourquoi le simulateur officiel peut différer
export function EstimateNotes({ r, className }: { r: TaxResult; className: string }) {
  const p = TAX_PARAMETERS[r.taxYear as unknown as keyof typeof TAX_PARAMETERS];
  return (
    <>
      {r.cehr > 0 && (
        <p className={className} role="status">
          Ce montant comprend {formatEuros(r.cehr + r.cdhr)} de contributions sur les hauts revenus.
          Si vos revenus ont bondi cette année, la somme réelle peut être plus faible :
          l’administration les compare aux deux années précédentes.
        </p>
      )}
      <p className={className}>
        Estimation avec les règles de {r.taxYear}.{" "}
        {"officialSiteBehind" in p &&
          p.officialSiteBehind &&
          "Le simulateur des impôts utilise encore celles de 2026 et peut afficher un autre montant. "}
        <Link href="/comment-on-calcule" className="text-link">
          Comment on calcule
        </Link>
      </p>
    </>
  );
}
