"use client";
import { type SubmitEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { FormError, FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { NewPasswordField } from "@/components/ui/new-password-field";
import { changePassword } from "@/features/account/change-password";

export function ChangePasswordForm() {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const [changeCount, setChangeCount] = useState(0);
  const [changed, setChanged] = useState(false);

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const newPassword = String(values.get("new"));
    setChanged(false);
    if (newPassword !== String(values.get("confirm")))
      return setError("Les mots de passe ne correspondent pas.");
    setIsPending(true);
    setError("");
    const failure = await changePassword(String(values.get("current")), newPassword);
    setIsPending(false);
    if (failure) return setError(failure);
    form.reset();
    setChangeCount(changeCount + 1);
    setChanged(true);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <FormField label="Mot de passe actuel" htmlFor="current">
        <Input
          id="current"
          name="current"
          type="password"
          autoComplete="current-password"
          required
        />
      </FormField>
      {/* key: the field is controlled, so resetting the form does not empty it */}
      <NewPasswordField key={changeCount} id="new" name="new" label="Nouveau mot de passe" />
      <FormField label="Confirmer le nouveau mot de passe" htmlFor="confirm">
        <Input id="confirm" name="confirm" type="password" autoComplete="new-password" required />
      </FormField>
      <FormError>{error}</FormError>
      {changed && (
        <p role="status" className="text-sm text-muted">
          Mot de passe modifié. Vos autres sessions ont été déconnectées.
        </p>
      )}
      <Button variant="primary" disabled={isPending}>
        Modifier le mot de passe
      </Button>
    </form>
  );
}
