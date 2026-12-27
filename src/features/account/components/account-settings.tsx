"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { authClient } from "@/features/auth/auth-client";
import { authErrorMessage } from "@/features/auth/auth-errors";
import { NewPasswordField } from "@/features/auth/components/password-field";
import { rewrapKey, type VaultKey } from "@/features/vault/crypto";

// La clé des données est emballée par le mot de passe : elle est réemballée avec le nouveau dans la même requête
// (app/api/vault-key/password). Rend le message d'erreur, ou null.
async function changePassword(currentPassword: string, newPassword: string) {
  const reading = await fetch("/api/vault-key").catch(() => null);
  if (!reading?.ok) return "Connexion perdue. Réessayez.";
  const { vaultKey } = (await reading.json()) as { vaultKey: VaultKey | null };
  let rewrappedKey: VaultKey | undefined;
  if (vaultKey) {
    try {
      rewrappedKey = await rewrapKey(vaultKey, { secret: currentPassword }, newPassword);
    } catch {
      // mauvais mot de passe actuel, ou clé encore emballée par un ancien mot de passe (oublié puis réinitialisé)
      return "Mot de passe actuel incorrect. Si vous l'avez réinitialisé, ouvrez d'abord vos données avec votre kit de secours.";
    }
  }
  const rep = await fetch("/api/vault-key/password", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ currentPassword, newPassword, vaultKey: rewrappedKey }),
  }).catch(() => null);
  if (rep?.ok) return null;
  const body = await rep?.json().catch(() => null);
  return authErrorMessage({ code: body?.code, message: body?.error, status: rep?.status });
}

export function ChangePasswordForm() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const [cleared, setCleared] = useState(0);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const newPassword = String(f.get("new"));
    if (newPassword !== String(f.get("confirm")))
      return setMessage({ tone: "error", text: "Les mots de passe ne correspondent pas." });
    setPending(true);
    setMessage(null);
    const error = await changePassword(String(f.get("current")), newPassword);
    setPending(false);
    if (error) return setMessage({ tone: "error", text: error });
    form.reset();
    setCleared(cleared + 1);
    setMessage({
      tone: "ok",
      text: "Mot de passe modifié. Vos autres sessions ont été déconnectées.",
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="space-y-1.5">
        <label htmlFor="current" className="text-sm font-medium">
          Mot de passe actuel
        </label>
        <input
          id="current"
          name="current"
          type="password"
          autoComplete="current-password"
          required
          className="input"
        />
      </div>
      {/* key remounts the controlled field when the form is cleared */}
      <NewPasswordField key={cleared} id="new" name="new" label="Nouveau mot de passe" />
      <div className="space-y-1.5">
        <label htmlFor="confirm" className="text-sm font-medium">
          Confirmer le nouveau mot de passe
        </label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          className="input"
        />
      </div>
      {message && (
        <p
          role={message.tone === "error" ? "alert" : "status"}
          className={`text-sm ${message.tone === "error" ? "text-danger" : "text-muted"}`}
        >
          {message.text}
        </p>
      )}
      <button className="btn btn-primary" disabled={pending}>
        Modifier le mot de passe
      </button>
    </form>
  );
}

const CONFIRM_WORD = "supprimer";

// OAuth-only accounts have no password to re-enter; Better Auth then requires a fresh session instead
export function DeleteAccount({ hasPassword }: { hasPassword: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [word, setWord] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");
    const password = hasPassword
      ? String(new FormData(e.currentTarget).get("password"))
      : undefined;
    const { error } = await authClient.deleteUser(password ? { password } : {});
    if (error) {
      setPending(false);
      return setError(authErrorMessage(error));
    }
    router.push("/");
    router.refresh();
  }

  if (!open) {
    return (
      <button
        type="button"
        className="btn text-danger hover:border-danger"
        onClick={() => setOpen(true)}
      >
        Supprimer le compte
      </button>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <p className="text-sm text-muted">
        Votre compte, votre dossier et vos comparaisons sont supprimés définitivement.
      </p>
      {hasPassword && (
        <div className="space-y-1.5">
          <label htmlFor="delete-password" className="text-sm font-medium">
            Mot de passe
          </label>
          <input
            id="delete-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="input"
          />
        </div>
      )}
      <div className="space-y-1.5">
        <label htmlFor="delete-word" className="text-sm font-medium">
          Tapez <strong className="font-semibold text-danger">{CONFIRM_WORD}</strong> pour confirmer
        </label>
        <input
          id="delete-word"
          value={word}
          onChange={(e) => setWord(e.target.value)}
          autoComplete="off"
          className="input"
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          className="btn border-danger bg-danger text-background hover:border-danger hover:opacity-90"
          disabled={pending || word.trim().toLowerCase() !== CONFIRM_WORD}
        >
          Supprimer définitivement
        </button>
        <button type="button" className="btn" onClick={() => setOpen(false)}>
          Annuler
        </button>
      </div>
    </form>
  );
}
