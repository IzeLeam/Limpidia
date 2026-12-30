import { List, ListItem, Paragraph, ProseSection } from "@/components/ui/prose";
import { TextLink } from "@/components/ui/text-link";
import { ComparisonTable } from "@/features/methodology/components/comparison-table";
import { ExamplesTable } from "@/features/methodology/components/examples-table";
import { SourceLink } from "@/features/methodology/components/source-link";
import { CURRENT_RULES, CURRENT_YEAR, PREVIOUS_YEAR } from "@/features/methodology/tax-years";
import { formatEuros, formatRate } from "@/lib/format";

const { incomeYear, brackets, allowance, pensions, lowIncomeDiscount, halfShareCap } =
  CURRENT_RULES;
const officialSiteTaxYear: string | undefined = CURRENT_RULES.officialSiteTaxYear;

const BRACKET_ROWS = brackets.map(([start, end, rate]) => ({
  label:
    end === Infinity
      ? `Au-delà de ${formatEuros(start)}`
      : start === 0
        ? `Jusqu’à ${formatEuros(end)}`
        : `De ${formatEuros(start)} à ${formatEuros(end)}`,
  values: [formatRate(rate)],
}));

/** Under the simulator: the rules behind the result, and what it leaves out. */
export function SimulatorGuide() {
  return (
    <article className="mx-auto max-w-3xl text-lg/[1.6]">
      <ProseSection id="bareme" title={`Le barème de l’impôt ${CURRENT_YEAR}`}>
        <Paragraph>
          L’impôt {CURRENT_YEAR} porte sur les revenus de {incomeYear}. Le revenu imposable du foyer
          est divisé par son nombre de parts, puis découpé en tranches. Chaque taux ne s’applique
          qu’à la partie du revenu située dans sa tranche.
        </Paragraph>
        <ComparisonTable columns={["Revenu imposable par part", "Taux"]} rows={BRACKET_ROWS} />
      </ProseSection>

      <ProseSection id="etapes" title="Comment votre impôt est calculé">
        <List>
          <ListItem>
            <strong>L’abattement de 10 %.</strong> Il se retire des salaires, dans la limite de{" "}
            {formatEuros(allowance.max)} par personne. Pour les pensions de retraite, le maximum est
            de {formatEuros(pensions.retirementPensionCap)} par foyer. Les retraités qui n’étaient
            pas imposables l’an dernier gardent un abattement plus élevé.
          </ListItem>
          <ListItem>
            <strong>Le nombre de parts.</strong> Une pour une personne seule, deux pour un couple
            marié ou pacsé. Les deux premiers enfants ajoutent une demi-part chacun, les suivants
            une part entière. L’économie est limitée à {formatEuros(halfShareCap)} par demi-part
            dans le cas général.
          </ListItem>
          <ListItem>
            <strong>Le barème.</strong> Il s’applique au revenu d’une part, puis le résultat est
            multiplié par le nombre de parts.
          </ListItem>
          <ListItem>
            <strong>La décote.</strong> Elle réduit les petits impôts :{" "}
            {formatEuros(lowIncomeDiscount.single)} pour une personne seule ou{" "}
            {formatEuros(lowIncomeDiscount.couple)} pour un couple, moins{" "}
            {formatRate(lowIncomeDiscount.rate)} de l’impôt.
          </ListItem>
        </List>
        <Paragraph>
          Toutes les règles et leurs sources sont dans{" "}
          <TextLink href="/comment-on-calcule">Comment on calcule</TextLink>.
        </Paragraph>
      </ProseSection>

      <ProseSection
        id="exemples"
        title={`Exemples : l’impôt ${CURRENT_YEAR} face à ${PREVIOUS_YEAR}`}
      >
        <ExamplesTable />
        <Paragraph>
          À revenu égal, un salarié paie souvent un peu moins, car les tranches montent. Beaucoup de
          retraités paient plus, car leur abattement baisse.
        </Paragraph>
      </ProseSection>

      {officialSiteTaxYear && (
        <ProseSection id="simulateur-officiel" title="Pourquoi le simulateur officiel diffère">
          <Paragraph>
            Le <SourceLink to="officialSimulator">simulateur des impôts</SourceLink> calcule encore
            avec les règles de {officialSiteTaxYear}. Il peut donc afficher un autre montant.{" "}
            <TextLink href="/comment-on-calcule#official-simulator">Voir les écarts</TextLink>.
          </Paragraph>
        </ProseSection>
      )}

      <ProseSection id="limites" title="Ce que ce simulateur ne compte pas">
        <Paragraph>
          Il s’en tient aux salaires, aux retraites, au chômage et aux enfants à charge. Les frais
          réels, les dons, l’emploi à domicile, les loyers, les placements et l’invalidité se
          remplissent dans le <TextLink href="/login?signup=1">dossier gratuit</TextLink>. Les
          revenus d’indépendant et la location meublée ne sont pas pris en charge :{" "}
          <TextLink href="/comment-on-calcule#limits">voir toutes les limites</TextLink>.
        </Paragraph>
        <Paragraph>
          Le résultat est une estimation : seul votre avis d’impôt fait foi. Limpidia n’a aucun lien
          avec l’administration fiscale.
        </Paragraph>
      </ProseSection>

      <ProseSection id="confidentialite" title="Que deviennent les montants saisis ?">
        <Paragraph>
          Rien. Le calcul se fait dans votre navigateur : vos réponses ne sont ni envoyées, ni
          enregistrées. Elles disparaissent quand vous fermez la page.
        </Paragraph>
      </ProseSection>
    </article>
  );
}
