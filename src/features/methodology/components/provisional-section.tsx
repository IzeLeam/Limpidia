import { Paragraph, ProseSection } from "@/features/legal/components/prose";
import { CURRENT_RULES } from "@/features/methodology/tax-years";
import { formatEuros } from "@/lib/format";

import { LearnMore } from "./learn-more";

const { pensions } = CURRENT_RULES;

/** Shown until the finance act is published. */
export function ProvisionalSection() {
  return (
    <ProseSection id="a-confirmer" title="Ce qui peut encore changer">
      <Paragraph>
        À la date de cette page, la loi de finances pour 2027 est votée, mais nous n’avons pas
        encore pu vérifier sa publication au Journal officiel. Le Conseil constitutionnel l’examine
        et peut en retirer des articles. Nous corrigerons le calcul s’il le faut.
      </Paragraph>
      <Paragraph>
        Deux points sont moins sûrs que les autres. Certains montants ne sont pas écrits dans la
        loi : nous les avons augmentés comme la première tranche. Et le nouveau maximum de{" "}
        {formatEuros(pensions.retirementPensionCap)} pour l’abattement des retraites repose sur
        notre lecture du texte.
      </Paragraph>
      <LearnMore about="notre lecture de l’abattement des retraites">
        <Paragraph>
          L’article 7 fixe un maximum de {formatEuros(pensions.retirementPensionCap)} par foyer pour
          les pensions de retraite. Quand un foyer reçoit aussi d’autres pensions, par exemple
          d’invalidité, nous appliquons ce maximum à la seule part des retraites dans l’abattement
          de chacun. Le plafond général de {formatEuros(pensions.cap)} reste valable pour
          l’ensemble.
        </Paragraph>
        <Paragraph>
          Les retraités sans impôt à payer sur leurs revenus 2025 gardent l’ancien calcul, avec la
          case prévue dans le dossier. L’administration n’a pas encore publié son programme pour
          2027 : nous comparerons dès que ce sera possible.
        </Paragraph>
      </LearnMore>
    </ProseSection>
  );
}
