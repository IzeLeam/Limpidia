import { List, ListItem, Paragraph, Subheading } from "@/features/legal/components/prose";
import { LearnMore } from "@/features/methodology/components/learn-more";
import { TaxCodeReference } from "@/features/methodology/components/tax-code-reference";
import { CURRENT_RULES } from "@/features/methodology/tax-years";
import { formatEuros } from "@/lib/format";

const { disabilityTopUp, halfShareCap, halfShareCapBoxL, singleParentCap, widowTopUp } =
  CURRENT_RULES;

export function SharesStep() {
  return (
    <>
      <Subheading>3. Le nombre de parts</Subheading>
      <Paragraph>
        Une personne seule compte pour une part, un couple marié ou pacsé pour deux. Les deux
        premiers enfants ajoutent une demi-part chacun, les suivants une part entière. L’économie
        obtenue grâce aux enfants a un maximum.
      </Paragraph>
      <LearnMore
        about="les parts et leur plafond"
        commentaries={[
          ["calcul des parts", 2235],
          ["plafonnement", 2494],
        ]}
      >
        <List>
          <ListItem>
            <strong>Plafond général :</strong> {formatEuros(halfShareCap)} par demi-part. Parent
            isolé (case T) : {formatEuros(singleParentCap)} pour la première part d’enfant.{" "}
            <TaxCodeReference articles="194, 195 et 197" />.
          </ListItem>
          <ListItem>
            <strong>Demi-part de la case L :</strong> plafond de {formatEuros(halfShareCapBoxL)}.
          </ListItem>
          <ListItem>
            <strong>Compléments :</strong> {formatEuros(disabilityTopUp)} pour les demi-parts
            d’invalidité ou d’ancien combattant, {formatEuros(widowTopUp)} pour un veuf ou une veuve
            avec une personne à charge.
          </ListItem>
          <ListItem>
            <strong>Résidence alternée :</strong> les parts des enfants sont divisées par deux.
          </ListItem>
        </List>
      </LearnMore>
    </>
  );
}
