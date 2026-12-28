const LINK = /\[([^\]]+)\]\(((?:https:\/\/|mailto:|\/)[^)\s]*)\)/g;

/** In legal texts, [word](address) is a link. An address starting with / is on the site. */
export function splitLinks(text: string): { text: string; url?: string }[] {
  const parts: { text: string; url?: string }[] = [];
  let position = 0;
  for (const match of text.matchAll(LINK)) {
    const [markup, label, url] = match;
    parts.push({ text: text.slice(position, match.index) }, { text: label, url });
    position = match.index + markup.length;
  }
  parts.push({ text: text.slice(position) });
  return parts.filter((part) => part.text);
}
