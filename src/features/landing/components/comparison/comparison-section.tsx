import { Section } from "@/features/landing/components/section";

import { ScenarioDemo } from "./scenario-demo";

export function ComparisonSection() {
  return (
    <Section
      id="comparison"
      title="Comparez avant"
      emphasis="de décider."
      lead="Cochez une idée et voyez ce qu’elle change sur votre impôt. Votre dossier, lui, ne bouge pas."
    >
      <ScenarioDemo />
    </Section>
  );
}
