import type { Metadata } from "next";

import { Paragraph } from "@/components/ui/prose";
import { TextLink } from "@/components/ui/text-link";
import { LegalPage } from "@/features/legal/components/legal-page";
import { AmountsSection } from "@/features/methodology/components/amounts-section";
import { CalculationSteps } from "@/features/methodology/components/calculation-steps";
import { EstimateSection } from "@/features/methodology/components/estimate-section";
import { LimitsSection } from "@/features/methodology/components/limits-section";
import { OfficialSimulatorSection } from "@/features/methodology/components/official-simulator-section";
import { ProvisionalSection } from "@/features/methodology/components/provisional-section";
import { SourcesSection } from "@/features/methodology/components/sources-section";
import { VerificationSection } from "@/features/methodology/components/verification-section";
import { CURRENT_RULES, CURRENT_YEAR } from "@/features/methodology/tax-years";

export const metadata: Metadata = {
  title: `Calcul de l’impôt ${CURRENT_YEAR} : étapes, barème et sources`,
  description:
    "Les règles suivies par Limpidia, leurs sources officielles, et pourquoi le simulateur des impôts peut afficher un autre montant.",
};

const LAST_UPDATED = "27 décembre 2026";

const { incomeYear, officialSiteTaxYear, provisional } = CURRENT_RULES;

export default function MethodologyPage() {
  return (
    <LegalPage title="Comment on calcule">
      <Paragraph className="mt-4 text-xl/[1.6]">
        Limpidia estime votre impôt {incomeYear + 1}, celui de vos revenus {incomeYear}, à partir de
        ce que vous saisissez et des textes officiels. Cette page dit quelles règles nous suivons,
        d’où viennent les chiffres et ce que le calcul ne couvre pas. Pour un premier résultat,
        essayez le <TextLink href="/simulateur-impot">simulateur gratuit</TextLink>.
      </Paragraph>
      <Paragraph className="text-base/[1.6] text-muted">Mise à jour le {LAST_UPDATED}</Paragraph>
      <EstimateSection />
      {officialSiteTaxYear && <OfficialSimulatorSection />}
      <CalculationSteps />
      <AmountsSection />
      {provisional && <ProvisionalSection />}
      <LimitsSection />
      <VerificationSection />
      <SourcesSection />
    </LegalPage>
  );
}
