import { Section } from "@/features/landing/components/section";

import { AutofillDemo } from "./autofill-demo";

export function AutofillSection() {
  return (
    <Section
      id="autofill"
      title="Le site des impôts,"
      emphasis="rempli pour vous."
      lead="Un clic sur l’extension, et votre dossier se reporte tout seul. Bientôt disponible."
      className="pt-2" // the ribbon above already gives the room
    >
      <AutofillDemo />
    </Section>
  );
}
