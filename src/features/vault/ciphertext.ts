import * as z from "zod";

import { isKnownVersion } from "./ciphertext-version";

/** What crypto.ts produces: <version>.<iv>.<ciphertext>, in base64. The server can only check its shape. */
export const ciphertextSchema = z
  .string()
  .regex(/^v\d+\.[A-Za-z0-9+/]+={0,2}\.[A-Za-z0-9+/]+={0,2}$/)
  .refine((block) => isKnownVersion(block.slice(0, block.indexOf("."))));

export const isCiphertext = (value: unknown): value is string =>
  ciphertextSchema.safeParse(value).success;

/** What an autosave sends: the new block, and the revisions of those it may replace (use-autosave.ts). */
export const savedBlockSchema = z.object({
  ciphertext: ciphertextSchema,
  replaces: z.array(z.string()),
});

export const CHANGED_ELSEWHERE =
  "Modifié dans un autre onglet ou sur un autre appareil. Rechargez la page pour continuer.";
