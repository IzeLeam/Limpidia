import { List, ListItem, Paragraph, Subheading } from "@/features/legal/components/prose";
import { LearnMore } from "@/features/methodology/components/learn-more";
import { TaxCodeReference } from "@/features/methodology/components/tax-code-reference";
import { formatRate } from "@/features/methodology/format-rate";
import { CURRENT_RULES } from "@/features/methodology/tax-years";
import { formatEuros } from "@/lib/format";

const { credits, taxBreaksCap } = CURRENT_RULES;

export function CreditsStep() {
  return (
    <>
      <Subheading>6. Les crédits d’impôt</Subheading>
      <Paragraph>
        Ils sont remboursés, même si vous ne payez pas d’impôt. Les plus courants concernent l’aide
        à domicile, la garde des enfants de moins de 6 ans et les cotisations syndicales.
      </Paragraph>
      <LearnMore
        about="les crédits"
        commentaries={[
          ["emploi à domicile", 3968],
          ["garde d’enfants", 865],
          ["cotisations syndicales", 1605],
          ["plafond global", 7249],
        ]}
      >
        <List>
          <ListItem>
            <strong>Emploi à domicile :</strong> {formatRate(credits.homeHelp.rate)} des dépenses
            nettes des aides, jusqu’à {formatEuros(credits.homeHelp.cap)}, plus{" "}
            {formatEuros(credits.homeHelp.increase)} par enfant ou par membre du foyer de 65 ans et
            plus, dans la limite de {formatEuros(credits.homeHelp.increasedCap)}. Plafonds plus
            élevés la première année ({formatEuros(credits.homeHelp.firstYearCap)}) et en cas
            d’invalidité ({formatEuros(credits.homeHelp.disabilityCap)}).{" "}
            <TaxCodeReference articles="199 sexdecies" />.
          </ListItem>
          <ListItem>
            <strong>Garde d’enfants :</strong> {formatRate(credits.childcare.rate)}, jusqu’à{" "}
            {formatEuros(credits.childcare.perChildCap)} de dépenses par enfant.{" "}
            <TaxCodeReference articles="200 quater B" />.
          </ListItem>
          <ListItem>
            <strong>Cotisations syndicales :</strong> {formatRate(credits.unionDues.rate)}, dans la
            limite de {formatRate(credits.unionDues.incomeLimit)} des salaires et pensions.{" "}
            <TaxCodeReference articles="199 quater C" />.
          </ListItem>
          <ListItem>
            <strong>Plafond global :</strong> l’emploi à domicile, la garde d’enfants et
            Loc’Avantages ne peuvent dépasser {formatEuros(taxBreaksCap)} d’avantage à eux trois.{" "}
            <TaxCodeReference articles="200-0 A" />.
          </ListItem>
        </List>
      </LearnMore>
    </>
  );
}
