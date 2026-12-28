import { TextLink } from "@/components/ui/text-link";
import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { getTaxParameters } from "@/features/tax-engine/tax-years";
import { formatEuros } from "@/lib/format";

/** Under the result: the levies on high incomes, and why the official simulator may show another amount. */
export function EstimateNotes({ result, className }: { result: TaxResult; className: string }) {
  const { officialSiteTaxYear } = getTaxParameters(result.taxYear);
  const highIncomeLevies = result.cehr + result.cdhr;
  return (
    <>
      {result.cehr > 0 && (
        <p className={className} role="status">
          Ce montant comprend {formatEuros(highIncomeLevies)} de contributions sur les hauts
          revenus. Si vos revenus ont bondi cette année, la somme réelle peut être plus faible :
          l’administration les compare aux deux années précédentes.
        </p>
      )}
      <p className={className}>
        Estimation avec les règles de {result.taxYear}.{" "}
        {officialSiteTaxYear &&
          `Le simulateur des impôts utilise encore celles de ${officialSiteTaxYear} et peut afficher un autre montant. `}
        <TextLink href="/comment-on-calcule">Comment on calcule</TextLink>
      </p>
    </>
  );
}
