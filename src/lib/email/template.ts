// Modèle unique des e-mails : le HTML et le texte brut sortent des mêmes données, et toute valeur est échappée ici.
// Tableaux et styles en ligne : c'est ce que lisent Outlook et Gmail. Aucune image, aucun script, aucun suivi d'ouverture.
export type Section = { title: string; texts: string[]; id?: string }; // id : ancre sur la page
type Block =
  | string
  | { code: string }
  | { button: string; url: string }
  | { link: string; url: string }
  | { rows: [string, string][]; total?: [string, string] };
export type Email = {
  preview: string; // ce que la boîte de réception montre après l'objet
  title: string;
  body: Block[];
  reason: string; // pourquoi cette personne reçoit ce message
  conditions?: Section[]; // contrat recopié en bas : le client en garde sa version
};
export type Site = { name: string; url: string; identity: string; links: [string, string][] };

const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const e = (s: string) => s.replace(/[&<>"']/g, (c) => HTML_ENTITIES[c]);

// Textes légaux : [mot](adresse) est un lien. Une adresse qui commence par / est sur le site.
export function splitLinks(text: string): { text: string; url?: string }[] {
  // split rend, en boucle : texte, mot du lien, adresse
  const p = text.split(/\[([^\]]+)\]\(((?:https:\/\/|mailto:|\/)[^)\s]*)\)/);
  return p.flatMap((t, i) =>
    i % 3 === 0 ? (t ? [{ text: t }] : []) : i % 3 === 1 ? [{ text: t, url: p[i + 1] }] : [],
  );
}

const FONT = "font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const HEADING_STYLE =
  "font-family:Georgia,'Times New Roman',serif;font-weight:normal;color:#0b3026";
const SMALL_TEXT = `${FONT};font-size:12px;line-height:18px;color:#5c6964`;

function blockToHtml(b: Block) {
  if (typeof b === "string") return `<p style="margin:0 0 16px">${e(b)}</p>`;
  if ("code" in b)
    return `<p style="margin:8px 0 24px;font-family:Consolas,Menlo,monospace;font-size:30px;line-height:36px;letter-spacing:6px;color:#0b3026">${e(b.code)}</p>`;
  if ("link" in b)
    return `<p style="margin:0 0 16px"><a href="${e(b.url)}" style="color:#0b3026;text-decoration:underline">${e(b.link)}</a></p>`;
  if ("button" in b)
    return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px"><tr><td bgcolor="#0b3026" style="border-radius:3px"><a href="${e(b.url)}" style="display:inline-block;padding:12px 22px;${FONT};font-size:15px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none">${e(b.button)}</a></td></tr></table>`;
  const row = ([k, v]: [string, string], fort = false) =>
    `<tr><td valign="top" style="padding:10px 16px 10px 0;border-top:1px solid #e6e1d6;word-break:normal;color:${fort ? "#1f2d28;font-weight:600" : "#5c6964"}">${e(k)}</td><td valign="top" align="right" style="padding:10px 0;border-top:1px solid #e6e1d6;word-break:break-word${fort ? ";font-weight:600" : ""}">${e(v)}</td></tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;border-bottom:1px solid #e6e1d6;${FONT};font-size:14px;line-height:20px;color:#1f2d28">${b.rows.map((l) => row(l)).join("")}${b.total ? row(b.total, true) : ""}</table>`;
}

const address = (url: string, site: Site) => (url.startsWith("/") ? site.url + url : url);
const link = (text: string, url: string, site: Site) =>
  `<a href="${e(address(url, site))}" style="color:#5c6964;text-decoration:underline">${e(text)}</a>`;

export function renderHtml({ preview, title, body, reason, conditions = [] }: Email, site: Site) {
  const legal = conditions
    .map(
      (s) =>
        `<p style="margin:16px 0 4px;font-weight:600;color:#1f2d28">${e(s.title)}</p>${s.texts
          .map(
            (t) =>
              `<p style="margin:0 0 8px">${splitLinks(t)
                .map((m) => (m.url ? link(m.text, m.url, site) : e(m.text)))
                .join("")}</p>`,
          )
          .join("")}`,
    )
    .join("");
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${e(title)}</title></head>
<body style="margin:0;padding:0;background:#f6f5f1">
<div style="display:none;max-height:0;overflow:hidden">${e(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f6f5f1"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;text-align:left">
<tr><td bgcolor="#ffffff" style="padding:28px 32px 16px;border:1px solid #e6e1d6;border-radius:3px;${FONT};font-size:15px;line-height:24px;color:#1f2d28;word-break:break-word">
<p style="margin:0 0 24px;padding:0 0 16px;border-bottom:1px solid #d9b799;${HEADING_STYLE};font-size:20px;line-height:24px">${e(site.name)}</p>
<h1 style="margin:0 0 16px;${HEADING_STYLE};font-size:24px;line-height:30px">${e(title)}</h1>
${body.map(blockToHtml).join("\n")}
</td></tr>
${legal && `<tr><td style="padding:24px 32px 0;${SMALL_TEXT}">${legal}</td></tr>`}
<tr><td style="padding:24px 32px 0;${SMALL_TEXT}">
<p style="margin:0 0 8px">${e(reason)}</p>
${site.identity && `<p style="margin:0 0 8px">${e(site.identity)}</p>`}
<p style="margin:0">${site.links.map(([t, u]) => link(t, u, site)).join(" &nbsp;·&nbsp; ")}</p>
</td></tr></table>
</td></tr></table>
</body></html>`;
}

function blockToText(b: Block) {
  if (typeof b === "string") return b;
  if ("code" in b) return b.code;
  if ("link" in b) return `${b.link} :\n${b.url}`;
  if ("button" in b) return `${b.button} :\n${b.url}`;
  return [...b.rows, ...(b.total ? [b.total] : [])].map(([k, v]) => `${k} : ${v}`).join("\n");
}

export function renderText({ title, body, reason, conditions = [] }: Email, site: Site) {
  const legal = conditions.map((s) =>
    [
      s.title.toUpperCase(),
      ...s.texts.map((t) =>
        splitLinks(t)
          .map((m) =>
            m.url && !m.url.endsWith(m.text) ? `${m.text} (${address(m.url, site)})` : m.text,
          )
          .join(""),
      ),
    ].join("\n"),
  );
  const pied = [reason, site.identity, ...site.links.map(([t, u]) => `${t} : ${address(u, site)}`)]
    .filter(Boolean)
    .join("\n");
  return [title, ...body.map(blockToText), "---", ...legal, pied].join("\n\n");
}
