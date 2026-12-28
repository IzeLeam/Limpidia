import { TextLink } from "@/components/ui/text-link";
import { splitLinks } from "@/lib/split-links";

/** Legal text where `[words](address)` is a link, the same source as the emails. */
export function LinkedText({ text }: { text: string }) {
  return splitLinks(text).map((part, index) =>
    part.url ? (
      <TextLink key={index} href={part.url}>
        {part.text}
      </TextLink>
    ) : (
      part.text
    ),
  );
}
