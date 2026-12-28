import { Plans } from "@/features/billing/components/plans";
import type { Offer } from "@/features/billing/offer";

import { Section } from "./section";

export function PricingSection({ offer }: { offer: Offer }) {
  return (
    <Section
      id="pricing"
      title="Gratuit pour calculer,"
      emphasis="Plus pour décider."
      lead="Un seul paiement par saison. Aucun abonnement."
    >
      <Plans offer={offer} member={null} headingLevel="h3" />
    </Section>
  );
}
