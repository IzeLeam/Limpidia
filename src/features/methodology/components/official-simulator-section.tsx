import { Paragraph, ProseSection } from "@/features/legal/components/prose";
import { EXAMPLES, netTax } from "@/features/methodology/examples";
import { formatRate } from "@/features/methodology/format-rate";
import { CURRENT_RULES, CURRENT_YEAR, PREVIOUS_YEAR } from "@/features/methodology/tax-years";
import { formatEuros } from "@/lib/format";

import { ComparisonTable } from "./comparison-table";
import { LearnMore } from "./learn-more";
import { SourceLink } from "./source-link";

const { socialLevies } = CURRENT_RULES;

const ROWS = EXAMPLES.map(({ label, answers }) => ({
  label,
  values: [PREVIOUS_YEAR, CURRENT_YEAR].map((year) => formatEuros(netTax(answers, year))),
}));

/** Shown while the official simulator still applies the previous rules. */
export function OfficialSimulatorSection() {
  return (
    <ProseSection
      id="simulateur-officiel"
      title="Pourquoi le simulateur des impôts affiche un autre montant"
    >
      <Paragraph>
        Le <SourceLink to="officialSimulator">simulateur officiel 2027</SourceLink> est en ligne,
        mais il calcule encore avec les règles de 2026. L’administration l’a ouvert en avance pour
        les très hauts revenus, et annonce qu’il pourra changer après le vote de la loi de finances.
        Limpidia applique déjà la loi votée le 18 décembre 2026.
      </Paragraph>
      <ComparisonTable
        caption="Impôt sur le revenu, pour les mêmes réponses"
        columns={["Situation", `Règles de ${PREVIOUS_YEAR}`, `Règles de ${CURRENT_YEAR}`]}
        rows={ROWS}
      />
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
