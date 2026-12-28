import { List, ListItem, Paragraph, Subheading } from "@/features/legal/components/prose";
import { LearnMore } from "@/features/methodology/components/learn-more";
import { TaxCodeReference } from "@/features/methodology/components/tax-code-reference";
import { formatRate } from "@/features/methodology/format-rate";
import { CURRENT_RULES } from "@/features/methodology/tax-years";
import { formatEuros } from "@/lib/format";

const { allowance, investmentIncome, pensions, rental, wages } = CURRENT_RULES;

export function IncomeStep() {
  return (
    <>
      <Subheading>1. Vos revenus</Subheading>
      <Paragraph>
        On additionne les revenus du foyer. Les salaires sont réduits de 10 % pour les frais
        professionnels, ou de vos frais réels s’ils sont plus élevés. Les pensions ont aussi un
        abattement de 10 %, avec un maximum plus bas pour les retraites à partir de 2027.
      </Paragraph>
      <LearnMore
        about="les revenus"
        commentaries={[
          ["salaires", 2382],
          ["pensions", 7458],
          ["rentes viagères", 369],
          ["micro-foncier", 3973],
          ["placements", 11224],
        ]}
      >
        <List>
          <ListItem>
            <strong>Salaires :</strong> abattement par personne, entre {formatEuros(allowance.min)}{" "}
            et {formatEuros(allowance.max)}. Les heures supplémentaires sont exonérées jusqu’à{" "}
            {formatEuros(wages.exemptOvertime)}, la prime de partage de la valeur jusqu’à{" "}
            {formatEuros(wages.exemptValueSharingBonus)} ou{" "}
            {formatEuros(wages.exemptValueSharingBonus * 2)}.{" "}
            <TaxCodeReference articles="81, 81 quater et 83" />.
          </ListItem>
          <ListItem>
            <strong>Pensions :</strong> au moins {formatEuros(pensions.min)} par pensionné, au plus{" "}
            {formatEuros(pensions.cap)} par foyer, réparti entre pensionnés.{" "}
            <TaxCodeReference articles="158-5" />.
          </ListItem>
          <ListItem>
            <strong>Rentes viagères à titre onéreux :</strong> part imposable de 70, 50, 40 ou 30 %
            selon l’âge au premier versement. <TaxCodeReference articles="158-6" />.
          </ListItem>
          <ListItem>
            <strong>Loyers :</strong> micro-foncier jusqu’à {formatEuros(rental.microCap)}, avec{" "}
            {formatRate(rental.microAllowance)} d’abattement. Au réel, le déficit reporté sur les
            autres revenus est celui de votre déclaration 2044 (4BC).{" "}
            <TaxCodeReference articles="32 et 156" />.
          </ListItem>
          <ListItem>
            <strong>Placements et plus-values mobilières :</strong>{" "}
            {formatRate(investmentIncome.flatTax)} par défaut,{" "}
            {formatRate(investmentIncome.lifeInsuranceFlatTax)} pour certaines assurances-vie. Avec
            la case 2OP, tout le foyer passe au barème et les dividendes ont{" "}
            {formatRate(investmentIncome.dividendAllowance)} d’abattement.{" "}
            <TaxCodeReference articles="125-0 A, 158 et 200 A" />.
          </ListItem>
        </List>
      </LearnMore>
    </>
  );
}
