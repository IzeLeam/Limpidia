// Encryption of the members' data in the browser. The server only sees encrypted blocks and the wrapped key.
// - The data key (DEK, AES-256-GCM) is drawn at random for each member and never sent in clear.
// - It is wrapped twice: by a key derived from the member's secret with Argon2id (their password, or a passphrase
//   for a Google account), and by the recovery kit (160 random bits, so HKDF is enough).
// - Each block is bound to its context (`taxFileContext`, `scenarioContext`): copied elsewhere, it no longer opens.
import { argon2id } from "hash-wasm";

import type { Kdf } from "@/db/app-schema";

import { CURRENT_VERSION, type CiphertextVersion, isKnownVersion } from "./ciphertext-version";

/** What the server stores (table `vault_key`). */
export type VaultKey = { salt: string; kdf: Kdf; wrappedKey: string; recoveryWrappedKey: string };

export type NewVault = { vaultKey: VaultKey; kit: string; dek: CryptoKey };

// OWASP: at least 19 MiB and 2 passes. With a single derivation per sign-in we can afford more.
// Stored with the wrapped key: raising them later does not break the existing keys.
const KDF: Kdf = { algo: "argon2id", m: 64 * 1024, t: 3, p: 1 };
const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const KIT_LENGTH = 32; // 32 × 5 bits = 160 bits
const IV_LENGTH = 12;
const SALT_LENGTH = 16;

const subtle = globalThis.crypto.subtle;
const randomBytes = (length: number) => globalThis.crypto.getRandomValues(new Uint8Array(length));

const encodeText = (text: string) => new TextEncoder().encode(text);
// Not `String.fromCharCode(...bytes)`: Safari fails on large blocks
const toBase64 = (bytes: Uint8Array) =>
  btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
const fromBase64 = (base64: string) =>
  Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));

/** How each version encrypts. `context`: what a block is bound to (none for a wrapped key). */
const CIPHERS: Record<
  CiphertextVersion,
  (iv: Uint8Array<ArrayBuffer>, context?: string) => AesGcmParams
> = {
  v2: (iv, context) => ({
    name: "AES-GCM",
    iv,
    ...(context !== undefined && { additionalData: encodeText(context) }),
  }),
};

function newCipher(context?: string) {
  const iv = randomBytes(IV_LENGTH);
  return { iv, cipher: CIPHERS[CURRENT_VERSION](iv, context) };
}

/** `<version>.<iv>.<ciphertext>`; the server checks this shape (ciphertext.ts). */
const formatBlock = (iv: Uint8Array, ciphertext: ArrayBuffer) =>
  [CURRENT_VERSION, toBase64(iv), toBase64(new Uint8Array(ciphertext))].join(".");

function parseBlock(block: string, context?: string) {
  const [version, iv, ciphertext] = block.split(".");
  if (!isKnownVersion(version) || !iv || !ciphertext) throw new Error("Unknown encryption format");
  return {
    cipher: CIPHERS[version](fromBase64(iv), context),
    ciphertext: fromBase64(ciphertext),
  };
}

async function deriveSecretKey(secret: string, salt: string, kdf: Kdf) {
  const hash = await argon2id({
    password: secret,
    salt: fromBase64(salt),
    iterations: kdf.t,
    parallelism: kdf.p,
    memorySize: kdf.m,
    hashLength: 32,
    outputType: "binary",
  });
  return subtle.importKey("raw", new Uint8Array(hash), "AES-GCM", false, ["wrapKey", "unwrapKey"]);
}

/** Typed by hand: spaces, dashes and lower case are accepted. */
const normalizeKit = (kit: string) => kit.toUpperCase().replace(/[^A-Z2-7]/g, "");

export const isRecoveryKit = (kit: string) => normalizeKit(kit).length === KIT_LENGTH;

async function deriveKitKey(kit: string, salt: string) {
  if (!isRecoveryKit(kit)) throw new Error("Invalid recovery kit");
  const base = await subtle.importKey("raw", encodeText(normalizeKit(kit)), "HKDF", false, [
    "deriveKey",
  ]);
  return subtle.deriveKey(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: fromBase64(salt),
      // Part of the derivation: changed, no existing kit would open anything
      info: encodeText("limpidia-secours"),
    },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["wrapKey", "unwrapKey"],
  );
}

async function wrapKey(dek: CryptoKey, wrappingKey: CryptoKey) {
  const { iv, cipher } = newCipher();
  return formatBlock(iv, await subtle.wrapKey("raw", dek, wrappingKey, cipher));
}

/** Rejects (OperationError) when it is not the right wrapping key. */
async function unwrapKey(wrappedKey: string, wrappingKey: CryptoKey, extractable = false) {
  const { cipher, ciphertext } = parseBlock(wrappedKey);
  return subtle.unwrapKey("raw", ciphertext, wrappingKey, cipher, "AES-GCM", extractable, [
    "encrypt",
    "decrypt",
  ]);
}

/** Eight groups of four base32 characters, separated by dashes. */
const generateKit = () =>
  Array.from(randomBytes(KIT_LENGTH), (byte) => BASE32_ALPHABET[byte & 31])
    .join("")
    .replace(/.{4}(?=.)/g, "$&-");

/** A new data key. The one returned is not extractable: a script can use it, not take it away. */
export async function createVaultKey(secret: string): Promise<NewVault> {
  const salt = toBase64(randomBytes(SALT_LENGTH));
  const kit = generateKit();
  const dek = await subtle.generateKey({ name: "AES-GCM", length: 256 }, true, [
    "encrypt",
    "decrypt",
  ]);
  const secretKey = await deriveSecretKey(secret, salt, KDF);
  const vaultKey: VaultKey = {
    salt,
    kdf: KDF,
    wrappedKey: await wrapKey(dek, secretKey),
    recoveryWrappedKey: await wrapKey(dek, await deriveKitKey(kit, salt)),
  };
  return { vaultKey, kit, dek: await unwrapKey(vaultKey.wrappedKey, secretKey) };
}

export async function unlockKey(vaultKey: VaultKey, secret: string) {
  return unwrapKey(vaultKey.wrappedKey, await deriveSecretKey(secret, vaultKey.salt, vaultKey.kdf));
}

export async function unlockWithKit(vaultKey: VaultKey, kit: string) {
  return unwrapKey(vaultKey.recoveryWrappedKey, await deriveKitKey(kit, vaultKey.salt));
}

/** After a password change, or a forgotten password (with the kit): only the wrapping changes, not the data key. */
export async function rewrapKey(
  vaultKey: VaultKey,
  current: { secret: string } | { kit: string },
  newSecret: string,
): Promise<VaultKey> {
  const { salt, kdf, wrappedKey, recoveryWrappedKey } = vaultKey;
  const dek =
    "kit" in current
      ? await unwrapKey(recoveryWrappedKey, await deriveKitKey(current.kit, salt), true)
      : await unwrapKey(wrappedKey, await deriveSecretKey(current.secret, salt, kdf), true);
  return {
    ...vaultKey,
    kdf: KDF,
    wrappedKey: await wrapKey(dek, await deriveSecretKey(newSecret, salt, KDF)),
  };
}

export async function encrypt(dek: CryptoKey, value: unknown, context: string) {
  const { iv, cipher } = newCipher(context);
  const ciphertext = await subtle.encrypt(cipher, dek, encodeText(JSON.stringify(value)));
  return formatBlock(iv, ciphertext);
}

export async function decrypt<T>(dek: CryptoKey, block: string, context: string): Promise<T> {
  const { cipher, ciphertext } = parseBlock(block, context);
  const plaintext = await subtle.decrypt(cipher, dek, ciphertext);
  return JSON.parse(new TextDecoder().decode(plaintext));
}

// These contexts are part of what is already encrypted: a changed character makes every saved file unreadable.
export const taxFileContext = (userId: string) => `dossier:${userId}`;
export const scenarioContext = (userId: string, id: string) => `comparaison:${userId}:${id}`;
