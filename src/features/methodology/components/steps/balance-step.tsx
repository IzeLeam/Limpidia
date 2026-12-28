import { List, ListItem, Paragraph, Subheading } from "@/features/legal/components/prose";
import { LearnMore } from "@/features/methodology/components/learn-more";
import { SourceLink } from "@/features/methodology/components/source-link";
import { TaxCodeReference } from "@/features/methodology/components/tax-code-reference";
import { formatRate } from "@/features/methodology/format-rate";
import { CURRENT_RULES } from "@/features/methodology/tax-years";
import { formatEuros } from "@/lib/format";

const { collectionThreshold, highIncome, socialLevies } = CURRENT_RULES;

export function BalanceStep() {
  return (
    <>
      <Subheading>7. Ce qui reste à payer</Subheading>
      <Paragraph>
        On ajoute l’impôt à taux fixe sur les placements et, pour les hauts revenus, deux
        contributions. Puis on retire ce que vous avez déjà versé, dont le prélèvement à la source.
        Les prélèvements sociaux sur les loyers, les plus-values et les rentes sont affichés à part.
      </Paragraph>
      <LearnMore
        about="les hauts revenus, les prélèvements sociaux et les seuils"
        commentaries={[
          ["prélèvement à la source", 11247],
          ["contribution exceptionnelle", 7804],
          ["contribution différentielle", 15093],
        ]}
      >
        <List>
          <ListItem>
            <strong>Contribution exceptionnelle (CEHR) :</strong>{" "}
            {formatRate(highIncome.taxBands[0][2])} du revenu fiscal de référence au-delà de{" "}
            {formatEuros(highIncome.threshold)}, puis {formatRate(highIncome.taxBands[1][2])}{" "}
            au-delà de {formatEuros(highIncome.taxBands[1][0])}. Ces seuils doublent pour un couple.{" "}
            <TaxCodeReference articles="223 sexies" />.
          </ListItem>
          <ListItem>
            <strong>Contribution différentielle (CDHR) :</strong> à partir du même seuil, elle
            complète l’impôt pour qu’il atteigne {formatRate(highIncome.minimum.rate)} du revenu,
            avec une entrée progressive jusqu’à {formatEuros(highIncome.minimum.taperEnd)}.{" "}
            <TaxCodeReference articles="224" />.
          </ListItem>
          <ListItem>
            <strong>Loyers :</strong> {formatRate(socialLevies.csgCrds + socialLevies.solidarity)},
            soit {formatRate(socialLevies.csgCrds)} de CSG et CRDS et{" "}
            {formatRate(socialLevies.solidarity)} de prélèvement de solidarité.
          </ListItem>
          <ListItem>
            <strong>Plus-values mobilières et rentes viagères :</strong>{" "}
            {formatRate(socialLevies.investmentCsgCrds + socialLevies.solidarity)}, soit{" "}
            {formatRate(socialLevies.investmentCsgCrds)} et {formatRate(socialLevies.solidarity)}.
            La CSG sur ces revenus a augmenté de 1,4 point :{" "}
            <SourceLink to="socialSecurityAct2026">
              loi de financement de la Sécurité sociale pour 2026, art. 12
            </SourceLink>
            . Les loyers n’ont pas changé.
          </ListItem>
          <ListItem>
            <strong>Intérêts, dividendes et assurance-vie :</strong> votre banque prélève en général
            ces {formatRate(socialLevies.investmentCsgCrds + socialLevies.solidarity)} elle-même. Si
            vous remplissez les cases 2BH, 2CG, 2DF ou 2DG, nous les ajoutons sur la part qu’elles
            ne couvrent pas.
          </ListItem>
          <ListItem>
            <strong>Petits montants :</strong> un impôt de moins de{" "}
            {formatEuros(collectionThreshold)} avant crédits, ou des prélèvements sociaux de moins
            de {formatEuros(collectionThreshold)}, ne sont pas réclamés.{" "}
            <TaxCodeReference articles="1657" />.
          </ListItem>
          <ListItem>
            <strong>Revenu fiscal de référence :</strong> revenu imposable, plus les revenus taxés à
            taux fixe, l’abattement de 40 % sur les dividendes, l’épargne retraite déduite et les
            heures supplémentaires exonérées. <TaxCodeReference articles="1417" />.
          </ListItem>
          <ListItem>
            <strong>Taux de prélèvement à la source :</strong> celui du foyer, avant réductions et
            crédits. <TaxCodeReference articles="204 H" />.
          </ListItem>
        </List>
      </LearnMore>
    </>
  );
}
