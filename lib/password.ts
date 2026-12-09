import { ZxcvbnFactory } from "@zxcvbn-ts/core";
import * as common from "@zxcvbn-ts/language-common";
import * as en from "@zxcvbn-ts/language-en";
import { siteConfig } from "../site.config.ts"; // relative: also loaded by node --test

// Password policy, shared by the server hook (lib/auth.ts) and the strength meter.
// No composition rules (NIST SP 800-63B): length plus a guessability estimate, which
// rejects "Password123!" and accepts a long passphrase. A French project can swap in
// @zxcvbn-ts/language-fr for dictionary and feedback.
export const MIN_PASSWORD_LENGTH = 12;
export const MIN_PASSWORD_SCORE = 3; // zxcvbn: 0 (too guessable) .. 4 (very unguessable)

const zxcvbn = new ZxcvbnFactory({
  translations: en.translations,
  graphs: common.adjacencyGraphs,
  dictionary: { ...common.dictionary, ...en.dictionary },
});

export type PasswordCheck = { ok: boolean; score: number; message: string };

// userInputs: what an attacker would try first (email, names, product name)
export function checkPassword(password: string, userInputs: (string | undefined | null)[] = []): PasswordCheck {
  const inputs = [siteConfig.name, ...userInputs].filter((s): s is string => !!s);
  // email parts too: "camille.durand@acme.com" -> camille, durand, acme
  const words = inputs.flatMap((s) => [s, ...s.split(/[\s@._-]+/)]).filter((s) => s.length > 2);
  const { score, feedback } = zxcvbn.check(password, words);
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, score, message: `Use at least ${MIN_PASSWORD_LENGTH} characters.` };
  }
  if (score < MIN_PASSWORD_SCORE) {
    return {
      ok: false,
      score,
      message: feedback.warning || feedback.suggestions[0] || "This password is too easy to guess.",
    };
  }
  return { ok: true, score, message: "" };
}
