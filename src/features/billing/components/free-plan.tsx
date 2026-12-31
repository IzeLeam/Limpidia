import type { ReactNode } from "react";

import { FeatureList } from "./feature-list";
import { PlanPrice } from "./plan-price";

const FEATURES = [
  "Votre dossier, rempli question par question",
  "Votre impôt recalculé à chaque saisie, ligne par ligne",
  "Une comparaison offerte, pour tester une idée",
  "Vos données chiffrées dans votre navigateur",
];

/** The free plan. `children` is its call to action. */
export function FreePlan({
  headingLevel: Heading,
  children,
}: {
  headingLevel: "h2" | "h3";
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col border-t border-rule pt-7" aria-label="Gratuit">
      <Heading className="heading text-3xl">Gratuit</Heading>
      <PlanPrice amount="0 €">chaque saison</PlanPrice>
      <FeatureList list={FEATURES} />
      <div className="mt-8">{children}</div>
    </section>
  );
}
