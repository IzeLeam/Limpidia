import { List, ListItem, Paragraph, Subheading } from "@/features/legal/components/prose";
import { LearnMore } from "@/features/methodology/components/learn-more";
import { TaxCodeReference } from "@/features/methodology/components/tax-code-reference";
import { formatRate } from "@/features/methodology/format-rate";
import { CURRENT_RULES } from "@/features/methodology/tax-years";
import { formatEuros } from "@/lib/format";

const { donations75, reductions } = CURRENT_RULES;

export function ReductionsStep() {
  return (
    <>
      <Subheading>5. Les réductions d’impôt</Subheading>
      <Paragraph>
        Elles diminuent l’impôt, au mieux jusqu’à zéro : ce qui dépasse n’est pas remboursé. On y
        trouve les dons, l’hébergement en maison de retraite médicalisée ou les locations
        Loc’Avantages.
      </Paragraph>
      <LearnMore
        about="les réductions"
        commentaries={[
          ["dons", 5873],
          ["hébergement et dépendance", 526],
        ]}
      >
        <List>
          <ListItem>
            <strong>Aide aux personnes en difficulté :</strong> {formatRate(donations75.rate)} des
            dons, jusqu’à {formatEuros(donations75.cap)}. Le reste passe à{" "}
            {formatRate(reductions.publicInterestDonations.rate)}.{" "}
            <TaxCodeReference articles="200" />.
          </ListItem>
          <ListItem>
            <strong>Autres dons :</strong> {formatRate(reductions.publicInterestDonations.rate)},
            dans la limite de {formatRate(reductions.publicInterestDonations.incomeShareCap)} du
            revenu imposable. L’excédent se reporte cinq ans.
          </ListItem>
          <ListItem>
            <strong>Hébergement d’une personne dépendante :</strong>{" "}
            {formatRate(reductions.nursingHome.rate)}, jusqu’à{" "}
            {formatEuros(reductions.nursingHome.cap)} de dépenses par personne.{" "}
            <TaxCodeReference articles="199 quindecies" />.
          </ListItem>
          <ListItem>
            <strong>Prestation compensatoire :</strong>{" "}
            {formatRate(reductions.compensatoryAllowance.rate)}, jusqu’à{" "}
            {formatEuros(reductions.compensatoryAllowance.cap)}.{" "}
            <TaxCodeReference articles="199 octodecies" />.
          </ListItem>
          <ListItem>
            <strong>Rente-survie et épargne handicap :</strong>{" "}
            {formatRate(reductions.survivorAnnuity.rate)}, jusqu’à{" "}
            {formatEuros(reductions.survivorAnnuity.cap)} plus{" "}
            {formatEuros(reductions.survivorAnnuity.increase)} par enfant.{" "}
            <TaxCodeReference articles="199 septies" />.
          </ListItem>
          <ListItem>
            <strong>Loc’Avantages :</strong> de 15 à 65 % des loyers selon la convention.{" "}
            <TaxCodeReference articles="199 tricies" />.
          </ListItem>
        </List>
      </LearnMore>
    </>
  );
}
