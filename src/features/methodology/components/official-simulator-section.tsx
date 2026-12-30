import { Paragraph, ProseSection } from "@/components/ui/prose";
import { CURRENT_RULES } from "@/features/methodology/tax-years";
import { formatRate } from "@/lib/format";

import { ExamplesTable } from "./examples-table";
import { LearnMore } from "./learn-more";
import { SourceLink } from "./source-link";

const { socialLevies } = CURRENT_RULES;

/** Shown while the official simulator still applies the previous rules. */
export function OfficialSimulatorSection() {
  return (
    <ProseSection
      id="official-simulator"
      title="Pourquoi le simulateur des impôts affiche un autre montant"
    >
      <Paragraph>
        Le <SourceLink to="officialSimulator">simulateur officiel 2027</SourceLink> est en ligne,
        mais il calcule encore avec les règles de 2026. L’administration l’a ouvert en avance pour
        les très hauts revenus, et annonce qu’il pourra changer après le vote de la loi de finances.
        Limpidia applique déjà la loi votée le 18 décembre 2026.
      </Paragraph>
      <ExamplesTable />
      <Paragraph>
        Les salariés paient souvent un peu moins, car les tranches montent. Beaucoup de retraités
        paient plus, car leur abattement de 10 % baisse.
      </Paragraph>
      <LearnMore about="les autres écarts possibles">
        <Paragraph>
          <strong>Dividendes, intérêts et assurance-vie.</strong> Le simulateur officiel ajoute{" "}
          {formatRate(socialLevies.investmentCsgCrds + socialLevies.solidarity)} de prélèvements
          sociaux tant que les cases 2BH et 2CG restent vides. En général, votre banque les a déjà
          retenus : nous ne les comptons donc pas. Vous pouvez aussi remplir ces cases dans votre
          dossier : les deux soldes concordent alors.
        </Paragraph>
        <Paragraph>
          <strong>Impôt net.</strong> Le simulateur officiel retire l’acompte de 12,8 % déjà payé
          sur vos placements (case 2CK) avant d’afficher l’impôt net. Nous le retirons après, dans
          le reste à payer.
        </Paragraph>
        <Paragraph>
          <strong>Revenus étrangers.</strong> Il refuse les salaires, pensions ou loyers étrangers
          ouvrant droit à un crédit d’impôt tant que leur total n’est pas inscrit en 8TK. Limpidia
          reporte ce total pour vous.
        </Paragraph>
      </LearnMore>
    </ProseSection>
  );
}
