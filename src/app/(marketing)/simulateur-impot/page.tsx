import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { StructuredData } from "@/components/structured-data";
import { siteConfig } from "@/config/site";
import { isSignUpOpen } from "@/features/auth/sign-up-access";
import { CURRENT_RULES, CURRENT_YEAR } from "@/features/methodology/tax-years";
import { Simulator } from "@/features/simulator/components/simulator";
import { SimulatorGuide } from "@/features/simulator/components/simulator-guide";

const title = `Simulateur d’impôt ${CURRENT_YEAR} sur les revenus ${CURRENT_RULES.incomeYear}`;
const description = `Calculez votre impôt ${CURRENT_YEAR}, gratuitement et sans compte : salaires, retraites, enfants. Barème, parts et décote détaillés étape par étape.`;

export const metadata: Metadata = { title, description };

const SIMULATOR_DATA = {
  "@type": "WebApplication",
  name: title,
  description,
  url: `${siteConfig.url}/simulateur-impot`,
  applicationCategory: "FinanceApplication",
  operatingSystem: "Any",
  inLanguage: "fr",
  offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" },
  publisher: { "@id": `${siteConfig.url}/#organization` },
};

export default function SimulatorPage() {
  return (
    <main className="page-container flex-1 pt-10 pb-24">
      <StructuredData data={SIMULATOR_DATA} />
      <PageHeader
        title={title}
        text="Gratuit et sans compte. Répondez à quelques questions : l’impôt se calcule à chaque réponse, et chaque étape s’explique."
      />
      <Simulator isSignUpOpen={isSignUpOpen()} />
      <div className="mt-16 border-t border-rule">
        <SimulatorGuide />
      </div>
    </main>
  );
}
