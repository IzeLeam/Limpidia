// The one template of the emails: the HTML and the plain text come from the same data, and every value is escaped here.
// Tables and inline styles are what Outlook and Gmail read. No image, no script, no tracking of who opens it.

/** A titled group of paragraphs, also used by the page of the terms of sale (`id` is its anchor there). */
export type Section = { title: string; texts: string[]; id?: string };

type Row = [label: string, value: string];
type Block =
  | string
  | { code: string }
  | { button: string; url: string }
  | { link: string; url: string }
  | { rows: Row[]; total?: Row };

export type Email = {
  /** What the inbox shows after the subject. */
  preview: string;
  title: string;
  body: Block[];
  /** Why this person receives this message. */
  reason: string;
  /** The contract, copied at the bottom so that the customer keeps their version of it. */
  conditions?: Section[];
};

export type Site = { name: string; url: string; identity: string; links: Row[] };

const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (character) => HTML_ENTITIES[character]);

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

const absoluteUrl = (url: string, site: Site) => (url.startsWith("/") ? site.url + url : url);

const FONT = "font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const HEADING_STYLE =
  "font-family:Georgia,'Times New Roman',serif;font-weight:normal;color:#0b3026";
const SMALL_TEXT = `${FONT};font-size:12px;line-height:18px;color:#5c6964`;

function blockToHtml(block: Block) {
  if (typeof block === "string") return `<p style="margin:0 0 16px">${escapeHtml(block)}</p>`;
  if ("code" in block)
    return `<p style="margin:8px 0 24px;font-family:Consolas,Menlo,monospace;font-size:30px;line-height:36px;letter-spacing:6px;color:#0b3026">${escapeHtml(block.code)}</p>`;
  if ("link" in block)
    return `<p style="margin:0 0 16px"><a href="${escapeHtml(block.url)}" style="color:#0b3026;text-decoration:underline">${escapeHtml(block.link)}</a></p>`;
  if ("button" in block)
    return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px"><tr><td bgcolor="#0b3026" style="border-radius:3px"><a href="${escapeHtml(block.url)}" style="display:inline-block;padding:12px 22px;${FONT};font-size:15px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none">${escapeHtml(block.button)}</a></td></tr></table>`;
  const rows = block.rows.map((row) => rowToHtml(row)).join("");
  const total = block.total ? rowToHtml(block.total, { isTotal: true }) : "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;border-bottom:1px solid #e6e1d6;${FONT};font-size:14px;line-height:20px;color:#1f2d28">${rows}${total}</table>`;
}

const rowToHtml = ([label, value]: Row, { isTotal = false } = {}) =>
  `<tr><td valign="top" style="padding:10px 16px 10px 0;border-top:1px solid #e6e1d6;word-break:normal;color:${isTotal ? "#1f2d28;font-weight:600" : "#5c6964"}">${escapeHtml(label)}</td><td valign="top" align="right" style="padding:10px 0;border-top:1px solid #e6e1d6;word-break:break-word${isTotal ? ";font-weight:600" : ""}">${escapeHtml(value)}</td></tr>`;

const footerLink = (text: string, url: string, site: Site) =>
  `<a href="${escapeHtml(absoluteUrl(url, site))}" style="color:#5c6964;text-decoration:underline">${escapeHtml(text)}</a>`;

const footerText = (text: string, site: Site) =>
  splitLinks(text)
    .map((part) => (part.url ? footerLink(part.text, part.url, site) : escapeHtml(part.text)))
    .join("");

const sectionToHtml = ({ title, texts }: Section, site: Site) =>
  `<p style="margin:16px 0 4px;font-weight:600;color:#1f2d28">${escapeHtml(title)}</p>${texts
    .map((text) => `<p style="margin:0 0 8px">${footerText(text, site)}</p>`)
    .join("")}`;

export function renderHtml({ preview, title, body, reason, conditions = [] }: Email, site: Site) {
  const legal = conditions.map((section) => sectionToHtml(section, site)).join("");
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:#f6f5f1">
<div style="display:none;max-height:0;overflow:hidden">${escapeHtml(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f6f5f1"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;text-align:left">
<tr><td bgcolor="#ffffff" style="padding:28px 32px 16px;border:1px solid #e6e1d6;border-radius:3px;${FONT};font-size:15px;line-height:24px;color:#1f2d28;word-break:break-word">
<p style="margin:0 0 24px;padding:0 0 16px;border-bottom:1px solid #d9b799;${HEADING_STYLE};font-size:20px;line-height:24px">${escapeHtml(site.name)}</p>
<h1 style="margin:0 0 16px;${HEADING_STYLE};font-size:24px;line-height:30px">${escapeHtml(title)}</h1>
${body.map(blockToHtml).join("\n")}
</td></tr>
${legal && `<tr><td style="padding:24px 32px 0;${SMALL_TEXT}">${legal}</td></tr>`}
<tr><td style="padding:24px 32px 0;${SMALL_TEXT}">
<p style="margin:0 0 8px">${escapeHtml(reason)}</p>
${site.identity && `<p style="margin:0 0 8px">${escapeHtml(site.identity)}</p>`}
<p style="margin:0">${site.links.map(([label, url]) => footerLink(label, url, site)).join(" &nbsp;·&nbsp; ")}</p>
</td></tr></table>
</td></tr></table>
</body></html>`;
}

function blockToText(block: Block) {
  if (typeof block === "string") return block;
  if ("code" in block) return block.code;
  if ("link" in block) return `${block.link} :\n${block.url}`;
  if ("button" in block) return `${block.button} :\n${block.url}`;
  const rows = block.total ? [...block.rows, block.total] : block.rows;
  return rows.map(([label, value]) => `${label} : ${value}`).join("\n");
}

/** A link reads "word (address)", unless the word is already the address. */
const spellOutLinks = (text: string, site: Site) =>
  splitLinks(text)
    .map((part) =>
      part.url && !part.url.endsWith(part.text)
        ? `${part.text} (${absoluteUrl(part.url, site)})`
        : part.text,
    )
    .join("");

const sectionToText = ({ title, texts }: Section, site: Site) =>
  [title.toUpperCase(), ...texts.map((text) => spellOutLinks(text, site))].join("\n");

export function renderText({ title, body, reason, conditions = [] }: Email, site: Site) {
  const legal = conditions.map((section) => sectionToText(section, site));
  const links = site.links.map(([label, url]) => `${label} : ${absoluteUrl(url, site)}`);
  const footer = [reason, site.identity, ...links].filter(Boolean).join("\n");
  return [title, ...body.map(blockToText), "---", ...legal, footer].join("\n\n");
}
