import { List, ListItem, Paragraph, ProseSection, Subheading } from "@/components/ui/prose";
import { ExternalLink } from "@/components/ui/text-link";
import { listSources } from "@/features/methodology/sources";

export function SourcesSection() {
  return (
    <ProseSection id="sources" title="Les sources officielles">
      <Paragraph>
        Dans les volets « En savoir plus », chaque article cité mène à son texte. Le code et les
        commentaires en ligne peuvent encore décrire les règles de 2026 : pour 2027, nous suivons la
        loi votée.
      </Paragraph>
      <Subheading>Les textes</Subheading>
      <SourceList kind="text" />
      <Subheading>Les explications et outils de l’administration</Subheading>
      <SourceList kind="tool" />
    </ProseSection>
  );
}

function SourceList({ kind }: { kind: "text" | "tool" }) {
  return (
    <List>
      {listSources(kind).map(({ url, name, details }) => (
        <ListItem key={url}>
          <ExternalLink href={url}>{name}</ExternalLink>
          {details}
        </ListItem>
      ))}
    </List>
  );
}
