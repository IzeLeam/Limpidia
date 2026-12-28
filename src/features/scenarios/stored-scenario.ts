import { type PartialAnswers } from "@/features/tax-form/answers";
import { sanitizePartialAnswers } from "@/features/tax-form/stored-answers";

/** What a member's browser encrypts for one comparison. */
export type StoredScenario = { name: string; changes: PartialAnswers };

/** Reads a decrypted comparison. Those saved before 28 December 2026 used the keys `nom` and `modifications`. */
export function readStoredScenario(stored: Record<string, unknown>): StoredScenario {
  return {
    name: String(stored.name ?? stored.nom ?? ""),
    changes: sanitizePartialAnswers(stored.changes ?? stored.modifications),
  };
}
