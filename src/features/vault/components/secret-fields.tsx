import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { NewPasswordField } from "@/features/auth/components/password-field";
import { readNewPassphrase } from "@/features/vault/new-passphrase";

/** The secret that already protects the vault, or the sign-in password that will. */
export function CurrentSecretField({ label }: { label: string }) {
  return (
    <FormField label={label} htmlFor="secret">
      <Input
        id="secret"
        name="secret"
        type="password"
        autoComplete="current-password"
        required
        autoFocus
      />
    </FormField>
  );
}

/** What will protect the vault from now on: the sign-in password, or a new passphrase for a Google account. */
export function ProtectingSecretFields({
  hasPassword,
  passwordLabel,
}: {
  hasPassword: boolean;
  passwordLabel: string;
}) {
  if (hasPassword) return <CurrentSecretField label={passwordLabel} />;
  return (
    <>
      <NewPasswordField id="passphrase" name="passphrase" label="Phrase de chiffrement" />
      <FormField label="Confirmer la phrase" htmlFor="confirmation">
        <Input
          id="confirmation"
          name="confirmation"
          type="password"
          autoComplete="new-password"
          required
        />
      </FormField>
    </>
  );
}

/** Reads `ProtectingSecretFields`. */
export const readProtectingSecret = async (form: FormData, hasPassword: boolean) =>
  hasPassword ? String(form.get("secret")) : readNewPassphrase(form);
