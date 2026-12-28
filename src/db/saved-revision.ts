import { inArray, sql, type AnyColumn } from "drizzle-orm";

/** The encrypted block of a row is one of these revisions, its second part (features/vault/ciphertext-version.ts). */
export const isRevision = (ciphertext: AnyColumn, revisions: string[]) =>
  inArray(sql`split_part(${ciphertext}, '.', 2)`, revisions);
