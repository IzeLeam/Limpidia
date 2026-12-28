import { Paragraph, ProseSection } from "@/components/ui/prose";
import { TextLink } from "@/components/ui/text-link";
import { seller } from "@/config/seller";

import { LearnMore } from "./learn-more";

export function VerificationSection() {
  const { contact } = seller;
  return (
    <ProseSection id="verification" title="Comment nous vérifions">
      <Paragraph>
        Les 26 et 27 décembre 2026, nous avons comparé notre calcul au simulateur officiel sur 224
        foyers inventés : salariés, familles, retraités, propriétaires, épargnants, hauts revenus.
        Pour 115 d’entre eux, les cases et les montants ont été tirés au hasard. Avec les règles de
        2026, l’impôt net est le même à l’euro près dans les 224 cas.
      </Paragraph>
      <Paragraph>
        Cette comparaison n’est pas encore possible avec les règles de 2027. Nous la referons quand
        le simulateur officiel les appliquera. Elle ne couvre pas toutes les situations : une erreur
        reste possible.
      </Paragraph>
      <LearnMore about="cette comparaison">
        <Paragraph>
          Pour chaque foyer, six résultats sont comparés : nombre de parts, revenu imposable, revenu
          fiscal de référence, impôt avant crédits, impôt net et taux de prélèvement à la source.
          L’impôt net est rapproché après retrait de l’acompte 2CK. Pour 161 d’entre eux, nous
          comparons aussi les prélèvements sociaux, les contributions sur les hauts revenus et le
          reste à payer. Ces foyers sont recalculés à chaque modification du programme.
        </Paragraph>
        <Paragraph>
          Le tirage au hasard a révélé quelques écarts, dans des cas rares. Nous les avons corrigés
          avant de recommencer avec de nouveaux foyers. Nous avons écarté les dossiers que le
          simulateur officiel refuse, par exemple avec des revenus exceptionnels (0XX) ou des
          revenus étrangers exonérés (8TI). Ces deux règles suivent la loi, sans avoir pu être
          comparées.
        </Paragraph>
      </LearnMore>
      {contact && (
        <Paragraph>
          Un montant vous semble faux ? Écrivez à{" "}
          <TextLink href={`mailto:${contact}`}>{contact}</TextLink>, sans joindre de document
          fiscal. Nous vérifions et corrigeons si besoin.
        </Paragraph>
      )}
    </ProseSection>
  );
}
