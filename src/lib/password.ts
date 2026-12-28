import { ZxcvbnFactory } from "@zxcvbn-ts/core";
import * as common from "@zxcvbn-ts/language-common";
import * as en from "@zxcvbn-ts/language-en";
import * as fr from "@zxcvbn-ts/language-fr";

import { siteConfig } from "@/config/site";

// Password policy, shared by the server hook (password-hook.ts) and the strength meter.
// No composition rules (NIST SP 800-63B): length plus a guessability estimate, which
// rejects "Password123!" and accepts a long passphrase. French feedback, French and English dictionaries.
export const MIN_PASSWORD_LENGTH = 12;
const MIN_PASSWORD_SCORE = 3; // zxcvbn: 0 (too guessable) .. 4 (very unguessable)

const zxcvbn = new ZxcvbnFactory({
  translations: fr.translations,
  graphs: common.adjacencyGraphs,
  dictionary: { ...common.dictionary, ...en.dictionary, ...fr.dictionary },
});

export type PasswordCheck = { ok: boolean; score: number; message: string };

/** `userInputs`: what an attacker would try first (email, names). The product's name is always among them. */
export function checkPassword(
  password: string,
  userInputs: (string | undefined | null)[] = [],
): PasswordCheck {
  const inputs = [siteConfig.name, ...userInputs].filter((input): input is string => !!input);
  // email parts too: "camille.durand@acme.com" -> camille, durand, acme
  const words = inputs
    .flatMap((input) => [input, ...input.split(/[\s@._-]+/)])
    .filter((word) => word.length > 2);
  const { score, feedback } = zxcvbn.check(password, words);
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, score, message: `Au moins ${MIN_PASSWORD_LENGTH} caractères.` };
  }
  if (score < MIN_PASSWORD_SCORE) {
    return {
      ok: false,
      score,
      message:
        feedback.warning || feedback.suggestions[0] || "Ce mot de passe est trop facile à deviner.",
    };
  }
  return { ok: true, score, message: "" };
}
