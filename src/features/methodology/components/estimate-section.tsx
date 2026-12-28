import { Paragraph, ProseSection } from "@/features/legal/components/prose";

export function EstimateSection() {
  return (
    <ProseSection id="valeur" title="Ce que vaut le résultat">
      <Paragraph>
        C’est une estimation. Seule l’administration fixe le montant que vous devez, dans votre avis
        d’impôt. Limpidia n’a aucun lien avec elle et ne donne pas de conseil fiscal personnalisé.
      </Paragraph>
      <Paragraph>
        Le résultat dépend aussi de vos réponses : un montant oublié ou mis dans la mauvaise case
        change l’impôt. Relisez toujours votre déclaration avant de la signer.
      </Paragraph>
    </ProseSection>
  );
}
