import { splitLinks } from "@/lib/email/template";

import { ProseLink } from "./prose";

/** Legal text where `[words](address)` is a link, the same source as the emails. */
export function LinkedText({ text }: { text: string }) {
  return splitLinks(text).map((part, index) =>
    part.url ? (
      <ProseLink key={index} href={part.url}>
        {part.text}
      </ProseLink>
    ) : (
      part.text
    ),
  );
}
