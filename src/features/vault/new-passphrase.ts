/**
 * The passphrase chosen in a form (Google account), typed twice. Same policy as a password, checked here since the
 * server never sees it. Throws the reason, written for the member.
 */
export async function readNewPassphrase(form: FormData) {
  const passphrase = String(form.get("passphrase"));
  if (passphrase !== String(form.get("confirmation")))
    throw new Error("Les deux phrases ne correspondent pas.");
  // Loaded on demand: it comes with large dictionaries
  const { checkPassword } = await import("@/features/auth/password");
  const check = checkPassword(passphrase);
  if (!check.ok) throw new Error(check.message);
  return passphrase;
}
