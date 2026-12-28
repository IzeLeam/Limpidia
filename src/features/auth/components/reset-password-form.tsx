"use client";
import { useRouter } from "next/navigation";
import { type SubmitEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { FormError, FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { NewPasswordField } from "@/components/ui/new-password-field";
import { authClient } from "@/features/auth/auth-client";
import { authErrorMessage } from "@/features/auth/auth-errors";

import { AuthHeading } from "./auth-heading";

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const newPassword = String(form.get("password"));
    if (newPassword !== String(form.get("confirm")))
      return setError("Les mots de passe ne correspondent pas.");
    setIsPending(true);
    const { error } = await authClient.resetPassword({ newPassword, token });
    setIsPending(false);
    if (error) return setError(authErrorMessage(error));
    router.push("/login?reset=1");
  }

  return (
    <>
      <AuthHeading title="Choisir un nouveau mot de passe" />
      <form onSubmit={onSubmit} className="space-y-3">
        <NewPasswordField label="Nouveau mot de passe" />
        <FormField label="Confirmer le mot de passe" htmlFor="confirm">
          <Input id="confirm" name="confirm" type="password" autoComplete="new-password" required />
        </FormField>
        <FormError>{error}</FormError>
        <Button variant="primary" className="w-full" disabled={isPending}>
          Enregistrer le mot de passe
        </Button>
      </form>
    </>
  );
}
