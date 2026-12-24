// Modèle unique des e-mails : le HTML et le texte brut sortent des mêmes données, et toute valeur est échappée ici.
// Tableaux et styles en ligne : c'est ce que lisent Outlook et Gmail. Aucune image, aucun script, aucun suivi d'ouverture.
export type Section = { titre: string; textes: string[]; id?: string }; // id : ancre sur la page
type Bloc = string | { code: string } | { bouton: string; url: string } | { lien: string; url: string } | { lignes: [string, string][]; total?: [string, string] };
export type Courriel = {
  apercu: string; // ce que la boîte de réception montre après l'objet
  titre: string;
  corps: Bloc[];
  raison: string; // pourquoi cette personne reçoit ce message
  conditions?: Section[]; // contrat recopié en bas : le client en garde sa version
};
export type Site = { nom: string; url: string; identite: string; liens: [string, string][] };

const CARACTERES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const e = (s: string) => s.replace(/[&<>"']/g, (c) => CARACTERES[c]);

// Textes légaux : [mot](adresse) est un lien. Une adresse qui commence par / est sur le site.
export function morceaux(texte: string): { texte: string; url?: string }[] {
  // split rend, en boucle : texte, mot du lien, adresse
  const p = texte.split(/\[([^\]]+)\]\(((?:https:\/\/|mailto:|\/)[^)\s]*)\)/);
  return p.flatMap((t, i) => (i % 3 === 0 ? (t ? [{ texte: t }] : []) : i % 3 === 1 ? [{ texte: t, url: p[i + 1] }] : []));
}

const POLICE = "font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const TITRE = "font-family:Georgia,'Times New Roman',serif;font-weight:normal;color:#0b3026";
const PETIT = `${POLICE};font-size:12px;line-height:18px;color:#5c6964`;

function blocHtml(b: Bloc) {
  if (typeof b === "string") return `<p style="margin:0 0 16px">${e(b)}</p>`;
  if ("code" in b) return `<p style="margin:8px 0 24px;font-family:Consolas,Menlo,monospace;font-size:30px;line-height:36px;letter-spacing:6px;color:#0b3026">${e(b.code)}</p>`;
  if ("lien" in b) return `<p style="margin:0 0 16px"><a href="${e(b.url)}" style="color:#0b3026;text-decoration:underline">${e(b.lien)}</a></p>`;
  if ("bouton" in b) return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px"><tr><td bgcolor="#0b3026" style="border-radius:3px"><a href="${e(b.url)}" style="display:inline-block;padding:12px 22px;${POLICE};font-size:15px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none">${e(b.bouton)}</a></td></tr></table>`;
  const ligne = ([k, v]: [string, string], fort = false) =>
    `<tr><td valign="top" style="padding:10px 16px 10px 0;border-top:1px solid #e6e1d6;word-break:normal;color:${fort ? "#1f2d28;font-weight:600" : "#5c6964"}">${e(k)}</td><td valign="top" align="right" style="padding:10px 0;border-top:1px solid #e6e1d6;word-break:break-word${fort ? ";font-weight:600" : ""}">${e(v)}</td></tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;border-bottom:1px solid #e6e1d6;${POLICE};font-size:14px;line-height:20px;color:#1f2d28">${b.lignes.map((l) => ligne(l)).join("")}${b.total ? ligne(b.total, true) : ""}</table>`;
}

const adresse = (url: string, site: Site) => (url.startsWith("/") ? site.url + url : url);
const lien = (texte: string, url: string, site: Site) => `<a href="${e(adresse(url, site))}" style="color:#5c6964;text-decoration:underline">${e(texte)}</a>`;

export function enHtml({ apercu, titre, corps, raison, conditions = [] }: Courriel, site: Site) {
  const legal = conditions.map((s) => `<p style="margin:16px 0 4px;font-weight:600;color:#1f2d28">${e(s.titre)}</p>${s.textes
    .map((t) => `<p style="margin:0 0 8px">${morceaux(t).map((m) => (m.url ? lien(m.texte, m.url, site) : e(m.texte))).join("")}</p>`).join("")}`).join("");
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${e(titre)}</title></head>
<body style="margin:0;padding:0;background:#f6f5f1">
<div style="display:none;max-height:0;overflow:hidden">${e(apercu)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f6f5f1"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;text-align:left">
<tr><td bgcolor="#ffffff" style="padding:28px 32px 16px;border:1px solid #e6e1d6;border-radius:3px;${POLICE};font-size:15px;line-height:24px;color:#1f2d28;word-break:break-word">
<p style="margin:0 0 24px;padding:0 0 16px;border-bottom:1px solid #d9b799;${TITRE};font-size:20px;line-height:24px">${e(site.nom)}</p>
<h1 style="margin:0 0 16px;${TITRE};font-size:24px;line-height:30px">${e(titre)}</h1>
${corps.map(blocHtml).join("\n")}
</td></tr>
${legal && `<tr><td style="padding:24px 32px 0;${PETIT}">${legal}</td></tr>`}
<tr><td style="padding:24px 32px 0;${PETIT}">
<p style="margin:0 0 8px">${e(raison)}</p>
${site.identite && `<p style="margin:0 0 8px">${e(site.identite)}</p>`}
<p style="margin:0">${site.liens.map(([t, u]) => lien(t, u, site)).join(" &nbsp;·&nbsp; ")}</p>
</td></tr></table>
</td></tr></table>
</body></html>`;
}

function blocTexte(b: Bloc) {
  if (typeof b === "string") return b;
  if ("code" in b) return b.code;
  if ("lien" in b) return `${b.lien} :\n${b.url}`;
  if ("bouton" in b) return `${b.bouton} :\n${b.url}`;
  return [...b.lignes, ...(b.total ? [b.total] : [])].map(([k, v]) => `${k} : ${v}`).join("\n");
}

export function enTexte({ titre, corps, raison, conditions = [] }: Courriel, site: Site) {
  const legal = conditions.map((s) => [s.titre.toUpperCase(), ...s.textes.map((t) =>
    morceaux(t).map((m) => (m.url && !m.url.endsWith(m.texte) ? `${m.texte} (${adresse(m.url, site)})` : m.texte)).join(""))].join("\n"));
  const pied = [raison, site.identite, ...site.liens.map(([t, u]) => `${t} : ${adresse(u, site)}`)].filter(Boolean).join("\n");
  return [titre, ...corps.map(blocTexte), "---", ...legal, pied].join("\n\n");
}
