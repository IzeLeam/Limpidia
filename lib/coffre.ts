// Chiffrement des dossiers dans le navigateur. Le serveur ne voit que des blocs chiffrés et l'enveloppe de la clé.
// - clé de données (AES-256-GCM) tirée au sort par membre, jamais transmise en clair ;
// - emballée deux fois : par une clé dérivée du secret du membre (mot de passe, ou phrase de chiffrement pour
//   un compte Google ; Argon2id) et par le kit de secours (160 bits aléatoires, HKDF suffit) ;
// - chaque bloc est lié à son contexte (`dossier:<userId>`, `comparaison:<userId>:<id>`) : recopié ailleurs, il ne s'ouvre plus.
import { argon2id } from "hash-wasm";

export type Kdf = { algo: "argon2id"; m: number; t: number; p: number };
// ce que le serveur stocke (table `cle`)
export type Cle = { sel: string; kdf: Kdf; enveloppe: string; enveloppeSecours: string };

// OWASP : au moins 19 Mio et 2 passes ; une seule dérivation par connexion permet de viser plus haut.
// Stockés avec l'enveloppe : les relever plus tard ne casse pas les clés existantes.
const KDF: Kdf = { algo: "argon2id", m: 64 * 1024, t: 3, p: 1 };
const VERSION = "v2";
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"; // base32
const KIT_CARACTERES = 32; // 32 × 5 bits = 160 bits

const subtle = globalThis.crypto.subtle;
const octets = (n: number) => globalThis.crypto.getRandomValues(new Uint8Array(n));
const texte = (s: string) => new TextEncoder().encode(s);
const b64 = (u: Uint8Array) => btoa(Array.from(u, (o) => String.fromCharCode(o)).join("")); // sans spread : gros blocs sous Safari
const deB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

function decouper(bloc: string): [Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>] {
  const [version, iv, donnees] = bloc.split(".");
  if (version !== VERSION || !iv || !donnees) throw new Error("Format de chiffrement inconnu");
  return [deB64(iv), deB64(donnees)];
}

async function cleSecret(secret: string, sel: string, kdf: Kdf) {
  const brut = await argon2id({
    password: secret, salt: deB64(sel), iterations: kdf.t, parallelism: kdf.p, memorySize: kdf.m, hashLength: 32, outputType: "binary",
  });
  return subtle.importKey("raw", new Uint8Array(brut), "AES-GCM", false, ["wrapKey", "unwrapKey"]);
}

// Espaces, tirets et minuscules tolérés à la saisie
export const normaliserKit = (kit: string) => kit.toUpperCase().replace(/[^A-Z2-7]/g, "");
export const kitValide = (kit: string) => normaliserKit(kit).length === KIT_CARACTERES;

async function cleKit(kit: string, sel: string) {
  if (!kitValide(kit)) throw new Error("Kit de secours invalide");
  const base = await subtle.importKey("raw", texte(normaliserKit(kit)), "HKDF", false, ["deriveKey"]);
  return subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: deB64(sel), info: texte("limpidia-secours") },
    base, { name: "AES-GCM", length: 256 }, false, ["wrapKey", "unwrapKey"],
  );
}

async function emballer(dek: CryptoKey, kek: CryptoKey) {
  const iv = octets(12);
  const donnees = new Uint8Array(await subtle.wrapKey("raw", dek, kek, { name: "AES-GCM", iv }));
  return [VERSION, b64(iv), b64(donnees)].join(".");
}

// Échoue (OperationError) si la clé d'emballage n'est pas la bonne
async function deballer(enveloppe: string, kek: CryptoKey, extractible = false) {
  const [iv, donnees] = decouper(enveloppe);
  return subtle.unwrapKey("raw", donnees, kek, { name: "AES-GCM", iv }, "AES-GCM", extractible, ["encrypt", "decrypt"]);
}

const tirerKit = () => Array.from(octets(KIT_CARACTERES), (o) => ALPHABET[o & 31]).join("").match(/.{4}/g)!.join("-");

// Nouvelle clé de données. La clé rendue n'est pas extractible : un script ne peut que s'en servir, pas l'emporter.
export async function creerCoffre(secret: string): Promise<{ cle: Cle; kit: string; dek: CryptoKey }> {
  const sel = b64(octets(16));
  const kit = tirerKit();
  const dek = await subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
  const kek = await cleSecret(secret, sel, KDF);
  const cle: Cle = { sel, kdf: KDF, enveloppe: await emballer(dek, kek), enveloppeSecours: await emballer(dek, await cleKit(kit, sel)) };
  return { cle, kit, dek: await deballer(cle.enveloppe, kek) };
}

export async function ouvrir(cle: Cle, secret: string) {
  return deballer(cle.enveloppe, await cleSecret(secret, cle.sel, cle.kdf));
}

export async function ouvrirAvecKit(cle: Cle, kit: string) {
  return deballer(cle.enveloppeSecours, await cleKit(kit, cle.sel));
}

// Changement de mot de passe, ou retour après un mot de passe oublié (avec le kit) : seule l'enveloppe change.
export async function reemballer(cle: Cle, actuel: { secret: string } | { kit: string }, nouveauSecret: string): Promise<Cle> {
  const kek = "kit" in actuel ? await cleKit(actuel.kit, cle.sel) : await cleSecret(actuel.secret, cle.sel, cle.kdf);
  const dek = await deballer("kit" in actuel ? cle.enveloppeSecours : cle.enveloppe, kek, true);
  return { ...cle, kdf: KDF, enveloppe: await emballer(dek, await cleSecret(nouveauSecret, cle.sel, KDF)) };
}

export async function chiffrer(dek: CryptoKey, valeur: unknown, contexte: string) {
  const iv = octets(12);
  const donnees = await subtle.encrypt({ name: "AES-GCM", iv, additionalData: texte(contexte) }, dek, texte(JSON.stringify(valeur)));
  return [VERSION, b64(iv), b64(new Uint8Array(donnees))].join(".");
}

export async function dechiffrer<T>(dek: CryptoKey, bloc: string, contexte: string): Promise<T> {
  const [iv, donnees] = decouper(bloc);
  const clair = await subtle.decrypt({ name: "AES-GCM", iv, additionalData: texte(contexte) }, dek, donnees);
  return JSON.parse(new TextDecoder().decode(clair));
}

export const contexteDossier = (userId: string) => `dossier:${userId}`;
export const contexteComparaison = (userId: string, id: string) => `comparaison:${userId}:${id}`;
