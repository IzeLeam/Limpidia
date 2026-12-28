/**
 * The formats of an encrypted block, named by its first characters. Saved data keeps the one it was written in.
 * To change the format: add a version here and how it is encrypted in crypto.ts, then make it the current one. Never
 * remove a version: whatever was written in it would no longer open.
 */
const CIPHERTEXT_VERSIONS = ["v2"] as const;

export type CiphertextVersion = (typeof CIPHERTEXT_VERSIONS)[number];

/** The version of every new block. */
export const CURRENT_VERSION: CiphertextVersion = "v2";

export const isKnownVersion = (version: string): version is CiphertextVersion =>
  CIPHERTEXT_VERSIONS.some((known) => known === version);

/** Identifies one encrypted block: its initialisation vector, drawn at random for each. */
export const revisionOf = (ciphertext: string) => ciphertext.split(".")[1];
