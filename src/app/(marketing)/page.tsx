import { redirect } from "next/navigation";

import { StructuredData } from "@/components/structured-data";
import { siteConfig } from "@/config/site";
import { getSession } from "@/features/auth/session";
import { isSignUpOpen } from "@/features/auth/sign-up-access";
import { billingEnabled } from "@/features/billing/config";
import { getOffer } from "@/features/billing/offer";
import { AutofillSection } from "@/features/landing/components/autofill/autofill-section";
import { ClosingSection } from "@/features/landing/components/closing-section";
import { ComparisonSection } from "@/features/landing/components/comparison/comparison-section";
import { VaultSection } from "@/features/landing/components/encryption/vault-section";
import { HeroSection } from "@/features/landing/components/hero/hero-section";
import { LandingMain } from "@/features/landing/components/landing-main";
import { PricingSection } from "@/features/landing/components/pricing-section";
import { RibbonDivider } from "@/features/landing/components/ribbon-divider";
import { getHeadcounts } from "@/features/landing/queries";

const { name, url } = siteConfig;

const SITE_DATA = {
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${url}/#organization`,
      name,
      url,
      logo: `${url}/apple-icon.png`,
    },
    {
      "@type": "WebSite",
      name,
      url,
      inLanguage: "fr",
      publisher: { "@id": `${url}/#organization` },
    },
  ],
};

export default async function HomePage() {
  if (await getSession()) redirect("/dossier");
  const [headcounts, offer] = await Promise.all([getHeadcounts(), getOffer(undefined)]);
  const signUpOpen = isSignUpOpen();
  return (
    <LandingMain>
      <StructuredData data={SITE_DATA} />
      <HeroSection headcounts={headcounts} isSignUpOpen={signUpOpen} />
      <VaultSection />
      <ComparisonSection />
      <RibbonDivider />
      <AutofillSection />
      {billingEnabled && <PricingSection offer={offer} />}
      <ClosingSection isSignUpOpen={signUpOpen} />
    </LandingMain>
  );
}
