import { List, ListItem, Paragraph, Subheading } from "@/features/legal/components/prose";
import { LearnMore } from "@/features/methodology/components/learn-more";
import { TaxCodeReference } from "@/features/methodology/components/tax-code-reference";
import { formatRate } from "@/features/methodology/format-rate";
import { CURRENT_RULES } from "@/features/methodology/tax-years";
import { formatEuros } from "@/lib/format";

const { marriedChildAllowance, retirementSavings, seniorAllowance, socialLevies } = CURRENT_RULES;

export function DeductionsStep() {
  return (
    <>
      <Subheading>2. Ce qui se déduit du revenu</Subheading>
      <Paragraph>
        On retire ensuite les pensions alimentaires versées, l’épargne retraite, la part de CSG
        déductible et l’abattement des personnes âgées ou invalides. Il reste le revenu imposable.
      </Paragraph>
      <LearnMore
        about="les déductions"
        commentaries={[
          ["pensions alimentaires", 2022],
          ["épargne retraite", 1124],
          ["personnes âgées ou invalides", 2036],
        ]}
      >
        <List>
          <ListItem>
            <strong>CSG déductible :</strong> celle de l’an dernier (6DE) et, avec l’option 2OP,{" "}
            {formatRate(socialLevies.deductibleCsg)} des placements déjà prélevés par votre banque
            (2BH, 2DF).
          </ListItem>
          <ListItem>
            <strong>Ordre :</strong> CSG déductible, pensions aux enfants majeurs, autres pensions,
            déductions diverses, monuments historiques, puis épargne retraite. Chacune est limitée
            au revenu restant.
          </ListItem>
          <ListItem>
            <strong>Pensions alimentaires :</strong> au plus {formatEuros(marriedChildAllowance)}{" "}
            par enfant majeur. Celles fixées par un jugement d’avant 2006 sont majorées de 25 %.{" "}
            <TaxCodeReference articles="156 et 196 B" />.
          </ListItem>
          <ListItem>
            <strong>Épargne retraite :</strong> déduite dans la limite du plafond de votre avis
            d’impôt (6PS à 6PU), que les conjoints peuvent mettre en commun (6QR). Sans plafond
            saisi, rien n’est déduit. Une personne qui vient de s’installer en France (6QW) dispose
            de quatre fois le plafond de l’année. Le détail du calcul affiche aussi le nouveau
            plafond ouvert par vos revenus : 10 % du revenu d’activité, entre{" "}
            {formatEuros(retirementSavings.min)} et {formatEuros(retirementSavings.max)}.{" "}
            <TaxCodeReference articles="163 quatervicies" />.
          </ListItem>
          <ListItem>
            <strong>Plus de 65 ans ou invalidité :</strong>{" "}
            {formatEuros(seniorAllowance.amount * 2)} par personne jusqu’à{" "}
            {formatEuros(seniorAllowance.doubleAllowanceIncome)} de revenu net global, puis{" "}
            {formatEuros(seniorAllowance.amount)} jusqu’à{" "}
            {formatEuros(seniorAllowance.singleAllowanceIncome)}.{" "}
            <TaxCodeReference articles="157 bis" />.
          </ListItem>
        </List>
      </LearnMore>
    </>
  );
}
