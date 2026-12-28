import { List, ListItem, Paragraph, Subheading } from "@/features/legal/components/prose";
import { LearnMore } from "@/features/methodology/components/learn-more";
import { TaxCodeReference } from "@/features/methodology/components/tax-code-reference";
import { formatRate } from "@/features/methodology/format-rate";
import { CURRENT_RULES } from "@/features/methodology/tax-years";
import { formatEuros } from "@/lib/format";

const { lowIncomeDiscount, overseas } = CURRENT_RULES;

export function ScaleStep() {
  return (
    <>
      <Subheading>4. Le barème et la décote</Subheading>
      <Paragraph>
        Le revenu imposable est divisé par le nombre de parts, puis découpé en tranches. Seule la
        partie qui dépasse un seuil est imposée au taux de la tranche. On multiplie ensuite par le
        nombre de parts. Si l’impôt obtenu est faible, la décote le réduit encore.
      </Paragraph>
      <LearnMore
        about="le barème, la décote et les arrondis"
        commentaries={[
          ["barème", 2491],
          ["décote", 2495],
          ["revenus exceptionnels", 4620],
          ["taux effectif", 4616],
        ]}
      >
        <List>
          <ListItem>
            <strong>Décote :</strong> {formatEuros(lowIncomeDiscount.single)} pour une personne
            seule ou {formatEuros(lowIncomeDiscount.couple)} pour un couple, moins{" "}
            {formatRate(lowIncomeDiscount.rate)} de l’impôt brut.{" "}
            <TaxCodeReference articles="197" />.
          </ListItem>
          <ListItem>
            <strong>Outre-mer :</strong> l’impôt brut baisse de {formatRate(overseas.I.rate)} en
            Guadeloupe, en Martinique et à La Réunion (au plus {formatEuros(overseas.I.cap)}), de{" "}
            {formatRate(overseas.G.rate)} en Guyane et à Mayotte (au plus{" "}
            {formatEuros(overseas.G.cap)}). Cette baisse passe avant la décote.
          </ListItem>
          <ListItem>
            <strong>Revenus exceptionnels (0XX) :</strong> système du quotient, avec un coefficient
            de 4. <TaxCodeReference articles="163-0 A" />.
          </ListItem>
          <ListItem>
            <strong>Revenus étrangers exonérés (8TI) :</strong> méthode du taux effectif.{" "}
            <TaxCodeReference articles="197 C" />.
          </ListItem>
          <ListItem>
            <strong>Arrondis :</strong> à l’euro le plus proche, aux mêmes étapes que le programme
            de l’administration.
          </ListItem>
        </List>
      </LearnMore>
    </>
  );
}
