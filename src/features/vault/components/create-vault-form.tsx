import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-field";
import { createVaultKey, type NewVault } from "@/features/vault/crypto";
import { sendVaultKey } from "@/features/vault/vault-key-api";

import { ProtectingSecretFields, readProtectingSecret } from "./secret-fields";
import { useVaultForm } from "./use-vault-form";
import { VaultForm } from "./vault-form";

export function CreateVaultForm({
  hasPassword,
  onCreated,
}: {
  hasPassword: boolean;
  onCreated: (vault: NewVault) => Promise<void>;
}) {
  // shortcut: the password typed here is not compared with the sign-in one; if it differs, it is asked again after each sign-in.
  const { pending, error, onSubmit } = useVaultForm(async (form) => {
    const vault = await createVaultKey(await readProtectingSecret(form, hasPassword));
    await sendVaultKey(vault.vaultKey);
    await onCreated(vault);
  });

  return (
    <VaultForm
      title="Protégez vos données"
      description={
        hasPassword
          ? "Vos données seront chiffrées dans votre navigateur avec votre mot de passe de connexion : personne d'autre ne peut les lire, pas même nous."
          : "Choisissez une phrase de chiffrement : vos données seront chiffrées dans votre navigateur avec elle, et personne d'autre ne peut les lire, pas même nous. Elle vous sera demandée à chaque connexion."
      }
      onSubmit={onSubmit}
    >
      <ProtectingSecretFields hasPassword={hasPassword} passwordLabel="Mot de passe de connexion" />
      <FormError>{error}</FormError>
      <Button variant="primary" disabled={pending}>
        {pending ? "Chiffrement…" : "Continuer"}
      </Button>
    </VaultForm>
  );
}
