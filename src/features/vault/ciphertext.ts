import * as z from "zod";

/** What crypto.ts produces: v2.<iv>.<ciphertext>, in base64. The server can only check its shape. */
export const ciphertextSchema = z
  .string()
  .regex(/^v2\.[A-Za-z0-9+/]+={0,2}\.[A-Za-z0-9+/]+={0,2}$/);

export const isCiphertext = (value: unknown): value is string =>
  ciphertextSchema.safeParse(value).success;
