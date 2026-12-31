import { redirect } from "next/navigation";

import { PageHeader } from "@/components/layout/page-header";
import { getSession } from "@/features/auth/session";
import { PendingPayment } from "@/features/billing/components/pending-payment";
import { Plans } from "@/features/billing/components/plans";
import { PricingQuestions } from "@/features/billing/components/pricing-questions";
import { billingEnabled } from "@/features/billing/config";
import { getOffer } from "@/features/billing/offer";

export const metadata = {
  title: "Tarifs",
  description:
    "Le dossier et le calcul de l’impôt sont gratuits. Plus ouvre jusqu’à 50 comparaisons, la déclaration case par case et l’extension, en un seul paiement par saison.",
};

export default async function PricingPage({ searchParams }: PageProps<"/tarifs">) {
  // The session first: without it the page would be frozen at build time, when the Stripe keys are missing
  const user = (await getSession())?.user;
  if (!billingEnabled) redirect("/");
  const offer = await getOffer(user?.id);
  // Back from Stripe before the payment is confirmed: no button, so as not to pay twice
  const isPaymentPending = !!(await searchParams).pending && !!user && !offer.hasAccess;
  return (
    <main className="page-container flex-1 pt-6 pb-24">
      {isPaymentPending ? (
        <PendingPayment />
      ) : (
        <>
          <PageHeader
            title="Tarifs"
            text="Calculer votre impôt est gratuit. Plus vous aide à décider et à déclarer."
          />
          <Plans offer={offer} member={user ? { plus: offer.hasAccess } : null} headingLevel="h2" />
          <PricingQuestions />
        </>
      )}
    </main>
  );
}
