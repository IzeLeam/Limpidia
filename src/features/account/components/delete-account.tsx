"use client";
import { useRouter } from "next/navigation";
import { type SubmitEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { FormError, FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/features/auth/auth-client";
import { authErrorMessage } from "@/features/auth/auth-errors";

const CONFIRM_WORD = "supprimer";

/** Accounts without a password (Google, GitHub) have nothing to type again: Better Auth asks for a recent sign-in instead. */
export function DeleteAccount({ hasPassword }: { hasPassword: boolean }) {
  const [open, setOpen] = useState(false);
  if (open) return <DeleteAccountForm hasPassword={hasPassword} onCancel={() => setOpen(false)} />;
  return (
    <Button type="button" className="text-danger hover:border-danger" onClick={() => setOpen(true)}>
      Supprimer le compte
    </Button>
  );
}

function DeleteAccountForm({
  hasPassword,
  onCancel,
}: {
  hasPassword: boolean;
  onCancel: () => void;
}) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const [word, setWord] = useState("");
  const confirmed = word.trim().toLowerCase() === CONFIRM_WORD;

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsPending(true);
    setError("");
    const password = hasPassword
      ? String(new FormData(event.currentTarget).get("password"))
      : undefined;
    const { error } = await authClient.deleteUser(password ? { password } : {});
    if (error) {
      setIsPending(false);
      return setError(authErrorMessage(error));
    }
    router.push("/");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <p className="text-sm text-muted">
        Votre compte, votre dossier et vos comparaisons sont supprimés définitivement.
      </p>
      {hasPassword && (
        <FormField label="Mot de passe" htmlFor="delete-password">
          <Input
            id="delete-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </FormField>
      )}
      <FormField
        label={
          <>
            Tapez <strong className="font-semibold text-danger">{CONFIRM_WORD}</strong> pour
            confirmer
          </>
        }
        htmlFor="delete-word"
      >
        <Input
          id="delete-word"
          value={word}
          onChange={(event) => setWord(event.target.value)}
          autoComplete="off"
        />
      </FormField>
      <FormError>{error}</FormError>
      <div className="flex gap-2">
        <Button variant="danger" disabled={isPending || !confirmed}>
          Supprimer définitivement
        </Button>
        <Button type="button" onClick={onCancel}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
