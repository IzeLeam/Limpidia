import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// AES-256-GCM. La clé (32 octets en base64) vit dans l'environnement, jamais en base : une copie de la base
// ou d'une sauvegarde ne livre rien de lisible. Le contexte (table, propriétaire) est authentifié : une ligne
// recopiée vers un autre utilisateur ne se déchiffre plus.
// shortcut: une seule clé, sans rotation ; pour en changer, déchiffrer puis rechiffrer toutes les lignes (préfixe v2).
const VERSION = "v1";

function cle(): Buffer {
  const k = Buffer.from(process.env.DATA_ENCRYPTION_KEY ?? "", "base64");
  if (k.length !== 32) throw new Error("DATA_ENCRYPTION_KEY must be 32 bytes in base64 (openssl rand -base64 32)");
  return k;
}

export function chiffrer(valeur: unknown, contexte: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", cle(), iv);
  c.setAAD(Buffer.from(contexte, "utf8"));
  const donnees = Buffer.concat([c.update(JSON.stringify(valeur), "utf8"), c.final()]);
  return [VERSION, iv.toString("base64"), c.getAuthTag().toString("base64"), donnees.toString("base64")].join(".");
}

export function dechiffrer<T>(texte: string, contexte: string): T {
  const [version, iv, tag, donnees] = texte.split(".");
  if (version !== VERSION) throw new Error("Unknown encryption format");
  const d = createDecipheriv("aes-256-gcm", cle(), Buffer.from(iv, "base64"));
  d.setAAD(Buffer.from(contexte, "utf8"));
  d.setAuthTag(Buffer.from(tag, "base64"));
  return JSON.parse(Buffer.concat([d.update(Buffer.from(donnees, "base64")), d.final()]).toString("utf8"));
}
