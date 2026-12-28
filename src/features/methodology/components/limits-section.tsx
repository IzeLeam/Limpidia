import { List, ListItem, Paragraph, ProseSection } from "@/features/legal/components/prose";

import { LearnMore } from "./learn-more";
import { SourceLink } from "./source-link";

export function LimitsSection() {
  return (
    <ProseSection id="limites" title="Ce que nous ne calculons pas">
      <Paragraph>
        Si vous êtes dans l’un de ces cas, l’impôt affiché sera incomplet ou faux. Utilisez plutôt
        le <SourceLink to="officialSimulator">simulateur officiel</SourceLink> ou demandez à votre
        centre des impôts.
      </Paragraph>
      <List>
        <ListItem>
          <strong>Indépendants :</strong> micro-entreprise, bénéfices industriels, commerciaux, non
          commerciaux ou agricoles.
        </ListItem>
        <ListItem>
          <strong>Location meublée,</strong> même occasionnelle.
        </ListItem>
        <ListItem>
          <strong>Investissements qui réduisent l’impôt :</strong> Pinel, Denormandie, outre-mer,
          parts de PME, Sofica.
        </ListItem>
        <ListItem>
          <strong>Revenus étrangers :</strong> la plupart des crédits d’impôt prévus par les
          conventions fiscales.
        </ListItem>
        <ListItem>
          <strong>Cryptoactifs, vente d’un bien immobilier</strong> et impôt sur la fortune
          immobilière.
        </ListItem>
        <ListItem>
          <strong>Décès du conjoint dans l’année.</strong>
        </ListItem>
      </List>
      <LearnMore about="les limites techniques">
        <List>
          <ListItem>
            <strong>Hauts revenus :</strong> la contribution exceptionnelle peut baisser quand le
            revenu dépasse d’au moins moitié la moyenne des deux années précédentes. Nous ne
            connaissons pas ces revenus : nous l’affichons sans cette baisse. L’acompte de
            contribution différentielle versé en décembre n’est pas déduit non plus.
          </ListItem>
          <ListItem>
            <strong>Plus-values :</strong> pas d’abattement pour durée de détention sur 3VG.
          </ListItem>
          <ListItem>
            <strong>Pensions alimentaires :</strong> plafond doublé pour un enfant marié ou chargé
            de famille non géré.
          </ListItem>
          <ListItem>
            <strong>Équipement du logement :</strong> bornes de recharge et équipements d’aide aux
            personnes non repris.
          </ListItem>
          <ListItem>
            <strong>Champs libres :</strong> « Autres revenus », « Autres réductions » et « Autres
            crédits » sont comptés tels que vous les saisissez, sans contrôle ni plafond.
          </ListItem>
        </List>
      </LearnMore>
    </ProseSection>
  );
}
