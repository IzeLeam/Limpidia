import { expect, test } from "vitest";

import { readNewPassphrase } from "./new-passphrase";

const STRONG = "velvet orbit cactus lantern";

function formWith(passphrase: string, confirmation: string) {
  const form = new FormData();
  form.set("passphrase", passphrase);
  form.set("confirmation", confirmation);
  return form;
}

test("a new passphrase is typed twice and follows the password policy", async () => {
  await expect(readNewPassphrase(formWith(STRONG, STRONG))).resolves.toBe(STRONG);
  await expect(readNewPassphrase(formWith(STRONG, "velvet"))).rejects.toThrow(/correspondent pas/);
  await expect(readNewPassphrase(formWith("short", "short"))).rejects.toThrow(/12 caractères/);
});
