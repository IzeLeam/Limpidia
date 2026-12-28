import { Button } from "@/components/ui/button";
import { FormError, FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { TextButton } from "@/components/ui/text-button";
import { isRecoveryKit, rewrapKey, unlockWithKit, type VaultKey } from "@/features/vault/crypto";
import { deleteVaultData, sendRewrappedKey } from "@/features/vault/vault-key-api";

import { ProtectingSecretFields, readProtectingSecret } from "./secret-fields";
import { useVaultForm } from "./use-vault-form";
import { VaultForm } from "./vault-form";

const START_OVER_WARNING =
  "Supprimer définitivement votre dossier et vos comparaisons, illisibles sans votre ancien secret ni votre kit ?";

/** After a forgotten secret: the kit opens the key, which is wrapped again with the current password or a new passphrase. */
export function RecoverForm({
  vaultKey,
  hasPassword,
  onRecovered,
  onBack,
  onDeleted,
}: {
  vaultKey: VaultKey;
  hasPassword: boolean;
  onRecovered: (dek: CryptoKey, vaultKey: VaultKey) => Promise<void>;
  onBack: () => void;
  onDeleted: () => Promise<void>;
}) {
  const { isPending, error, setError, onSubmit } = useVaultForm(async (form) => {
    const kit = String(form.get("kit"));
    if (!isRecoveryKit(kit))
      throw new Error("Un kit de secours compte 32 caractères (lettres et chiffres 2 à 7).");
    const dek = await unlockWithKit(vaultKey, kit).catch(() => {
      throw new Error("Ce kit de secours n'ouvre pas vos données.");
    });
    const secret = await readProtectingSecret(form, hasPassword);
    const rewrappedKey = await rewrapKey(vaultKey, { kit }, secret);
    await sendRewrappedKey(rewrappedKey);
    await onRecovered(dek, rewrappedKey);
  });

  async function startOver() {
    if (!confirm(START_OVER_WARNING)) return;
    try {
      await deleteVaultData();
    } catch {
      return setError("Suppression impossible. Réessayez.");
    }
    await onDeleted();
  }

  return (
    <VaultForm
      title="Kit de secours"
      description={
        hasPassword
          ? "Saisissez votre kit de secours et votre mot de passe actuel : vos données seront de nouveau protégées par ce mot de passe."
          : "Saisissez votre kit de secours et choisissez une nouvelle phrase de chiffrement."
      }
      onSubmit={onSubmit}
    >
      <FormField label="Kit de secours" htmlFor="kit">
        <Input
          id="kit"
          name="kit"
          required
          autoComplete="off"
          spellCheck={false}
          className="font-mono"
          placeholder="ABCD-EFGH-…"
        />
      </FormField>
      <ProtectingSecretFields hasPassword={hasPassword} passwordLabel="Mot de passe actuel" />
      <FormError>{error}</FormError>
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="primary" disabled={isPending}>
          {isPending ? "Ouverture…" : "Ouvrir mes données"}
        </Button>
        <TextButton className="text-sm" onClick={onBack}>
          Retour
        </TextButton>
      </div>
      <p className="border-t border-rule pt-4 text-sm text-muted">
        Ni {hasPassword ? "mot de passe" : "phrase de chiffrement"} ni kit ?{" "}
        <TextButton className="text-sm text-danger" onClick={startOver}>
          Repartir de zéro
        </TextButton>{" "}
        : votre dossier et vos comparaisons seront supprimés.
      </p>
    </VaultForm>
  );
}
