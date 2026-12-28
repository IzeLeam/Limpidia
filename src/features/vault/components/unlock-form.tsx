import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-field";
import { TextButton } from "@/components/ui/text-button";
import { unlockKey, type VaultKey } from "@/features/vault/crypto";

import { CurrentSecretField } from "./secret-fields";
import { useVaultForm } from "./use-vault-form";
import { VaultForm } from "./vault-form";

export function UnlockForm({
  vaultKey,
  hasPassword,
  onUnlocked,
  onUseKit,
}: {
  vaultKey: VaultKey;
  hasPassword: boolean;
  onUnlocked: (dek: CryptoKey) => Promise<void>;
  onUseKit: () => void;
}) {
  const { isPending, error, onSubmit } = useVaultForm(async (form) => {
    const dek = await unlockKey(vaultKey, String(form.get("secret"))).catch(() => {
      throw new Error(
        hasPassword
          ? "Ce mot de passe n'ouvre pas vos données. Si vous l'avez réinitialisé, utilisez votre kit de secours."
          : "Phrase de chiffrement incorrecte.",
      );
    });
    await onUnlocked(dek);
  });

  return (
    <VaultForm
      title="Déverrouiller vos données"
      description={
        hasPassword
          ? "Elles sont chiffrées dans votre navigateur : saisissez votre mot de passe pour les ouvrir. S'il a été réinitialisé après un oubli, il faut votre kit de secours."
          : "Elles sont chiffrées dans votre navigateur : saisissez votre phrase de chiffrement pour les ouvrir."
      }
      onSubmit={onSubmit}
    >
      <CurrentSecretField label={hasPassword ? "Mot de passe" : "Phrase de chiffrement"} />
      <FormError>{error}</FormError>
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="primary" disabled={isPending}>
          {isPending ? "Ouverture…" : "Déverrouiller"}
        </Button>
        <TextButton className="text-sm" onClick={onUseKit}>
          Utiliser mon kit de secours
        </TextButton>
      </div>
    </VaultForm>
  );
}
