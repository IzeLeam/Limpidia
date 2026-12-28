import { EmptyMessage } from "@/components/ui/empty-message";
import { TextLink } from "@/components/ui/text-link";

export function EmptyDeclaration() {
  return (
    <EmptyMessage>
      Aucune case remplie pour l’instant. <TextLink href="/dossier">Remplir mon dossier</TextLink>
    </EmptyMessage>
  );
}
