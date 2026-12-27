// Chiffrement des dossiers dans le navigateur. Le serveur ne voit que des blocs chiffrés et l'enveloppe de la clé.
// - clé de données (AES-256-GCM) tirée au sort par membre, jamais transmise en clair ;
// - emballée deux fois : par une clé dérivée du secret du membre (mot de passe, ou phrase de chiffrement pour
//   un compte Google ; Argon2id) et par le kit de secours (160 bits aléatoires, HKDF suffit) ;
// - chaque bloc est lié à son contexte (`dossier:<userId>`, `comparaison:<userId>:<id>`) : recopié ailleurs, il ne s'ouvre plus.
import { argon2id } from "hash-wasm";

import type { Kdf } from "@/db/app-schema";

// ce que le serveur stocke (table `cle`)
export type VaultKey = { salt: string; kdf: Kdf; wrappedKey: string; recoveryWrappedKey: string };

// OWASP : au moins 19 Mio et 2 passes ; une seule dérivation par connexion permet de viser plus haut.
// Stockés avec l'enveloppe : les relever plus tard ne casse pas les clés existantes.
const KDF: Kdf = { algo: "argon2id", m: 64 * 1024, t: 3, p: 1 };
const VERSION = "v2";
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"; // base32
const KIT_LENGTH = 32; // 32 × 5 bits = 160 bits

const subtle = globalThis.crypto.subtle;
const randomBytes = (n: number) => globalThis.crypto.getRandomValues(new Uint8Array(n));
const text = (s: string) => new TextEncoder().encode(s);
const b64 = (u: Uint8Array) => btoa(Array.from(u, (o) => String.fromCharCode(o)).join("")); // sans spread : gros blocs sous Safari
const deB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

function splitBlock(block: string): [Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>] {
  const [version, iv, ciphertext] = block.split(".");
  if (version !== VERSION || !iv || !ciphertext) throw new Error("Format de chiffrement inconnu");
  return [deB64(iv), deB64(ciphertext)];
}

async function deriveSecretKey(secret: string, salt: string, kdf: Kdf) {
  const gross = await argon2id({
    password: secret,
    salt: deB64(salt),
    iterations: kdf.t,
    parallelism: kdf.p,
    memorySize: kdf.m,
    hashLength: 32,
    outputType: "binary",
  });
  return subtle.importKey("raw", new Uint8Array(gross), "AES-GCM", false, ["wrapKey", "unwrapKey"]);
}

// Espaces, tirets et minuscules tolérés à la saisie
export const normalizeKit = (kit: string) => kit.toUpperCase().replace(/[^A-Z2-7]/g, "");
export const isRecoveryKit = (kit: string) => normalizeKit(kit).length === KIT_LENGTH;

async function deriveKitKey(kit: string, salt: string) {
  if (!isRecoveryKit(kit)) throw new Error("Kit de secours invalide");
  const base = await subtle.importKey("raw", text(normalizeKit(kit)), "HKDF", false, ["deriveKey"]);
  return subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: deB64(salt), info: text("limpidia-secours") },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["wrapKey", "unwrapKey"],
  );
}

async function wrapKey(dek: CryptoKey, kek: CryptoKey) {
  const iv = randomBytes(12);
  const ciphertext = new Uint8Array(await subtle.wrapKey("raw", dek, kek, { name: "AES-GCM", iv }));
  return [VERSION, b64(iv), b64(ciphertext)].join(".");
}

// Échoue (OperationError) si la clé d'emballage n'est pas la bonne
async function unwrapKey(wrappedKey: string, kek: CryptoKey, extractable = false) {
  const [iv, ciphertext] = splitBlock(wrappedKey);
  return subtle.unwrapKey("raw", ciphertext, kek, { name: "AES-GCM", iv }, "AES-GCM", extractable, [
    "encrypt",
    "decrypt",
  ]);
}

const generateKit = () =>
  Array.from(randomBytes(KIT_LENGTH), (o) => ALPHABET[o & 31])
    .join("")
    .match(/.{4}/g)!
    .join("-");

// Nouvelle clé de données. La clé rendue n'est pas extractible : un script ne peut que s'en servir, pas l'emporter.
export async function createVaultKey(
  secret: string,
): Promise<{ vaultKey: VaultKey; kit: string; dek: CryptoKey }> {
  const salt = b64(randomBytes(16));
  const kit = generateKit();
  const dek = await subtle.generateKey({ name: "AES-GCM", length: 256 }, true, [
    "encrypt",
    "decrypt",
  ]);
  const kek = await deriveSecretKey(secret, salt, KDF);
  const vaultKey: VaultKey = {
    salt,
    kdf: KDF,
    wrappedKey: await wrapKey(dek, kek),
    recoveryWrappedKey: await wrapKey(dek, await deriveKitKey(kit, salt)),
  };
  return { vaultKey, kit, dek: await unwrapKey(vaultKey.wrappedKey, kek) };
}

export async function unlockKey(vaultKey: VaultKey, secret: string) {
  return unwrapKey(vaultKey.wrappedKey, await deriveSecretKey(secret, vaultKey.salt, vaultKey.kdf));
}

export async function unlockWithKit(vaultKey: VaultKey, kit: string) {
  return unwrapKey(vaultKey.recoveryWrappedKey, await deriveKitKey(kit, vaultKey.salt));
}

// Changement de mot de passe, ou retour après un mot de passe oublié (avec le kit) : seule l'enveloppe change.
export async function rewrapKey(
  vaultKey: VaultKey,
  actuel: { secret: string } | { kit: string },
  newSecret: string,
): Promise<VaultKey> {
  const kek =
    "kit" in actuel
      ? await deriveKitKey(actuel.kit, vaultKey.salt)
      : await deriveSecretKey(actuel.secret, vaultKey.salt, vaultKey.kdf);
  const dek = await unwrapKey(
    "kit" in actuel ? vaultKey.recoveryWrappedKey : vaultKey.wrappedKey,
    kek,
    true,
  );
  return {
    ...vaultKey,
    kdf: KDF,
    wrappedKey: await wrapKey(dek, await deriveSecretKey(newSecret, vaultKey.salt, KDF)),
  };
}

export async function encrypt(dek: CryptoKey, value: unknown, context: string) {
  const iv = randomBytes(12);
  const ciphertext = await subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: text(context) },
    dek,
    text(JSON.stringify(value)),
  );
  return [VERSION, b64(iv), b64(new Uint8Array(ciphertext))].join(".");
}

export async function decrypt<T>(dek: CryptoKey, block: string, context: string): Promise<T> {
  const [iv, ciphertext] = splitBlock(block);
  const plaintext = await subtle.decrypt(
    { name: "AES-GCM", iv, additionalData: text(context) },
    dek,
    ciphertext,
  );
  return JSON.parse(new TextDecoder().decode(plaintext));
}

// These contexts are part of what is already encrypted: a changed character makes every saved file unreadable.
export const taxFileContext = (userId: string) => `dossier:${userId}`;
export const scenarioContext = (userId: string, id: string) => `comparaison:${userId}:${id}`;
