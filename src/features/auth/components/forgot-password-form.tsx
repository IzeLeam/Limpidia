"use client";
import { type SubmitEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { FormError, FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { TextLink } from "@/components/ui/text-link";
import { authClient } from "@/features/auth/auth-client";
import { authErrorMessage } from "@/features/auth/auth-errors";

import { AuthHeading } from "./auth-heading";
import { useCaptcha } from "./use-captcha";

export function ForgotPasswordForm({
  initialEmail,
  captchaSiteKey,
}: {
  initialEmail: string;
  captchaSiteKey: string;
}) {
  const captcha = useCaptcha(captchaSiteKey);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsPending(true);
    const email = String(new FormData(event.currentTarget).get("email")).trim();
    const { error } = await authClient.requestPasswordReset({
      email,
      redirectTo: "/reset-password",
      fetchOptions: captcha.fetchOptions,
    });
    setIsPending(false);
    captcha.reset();
    if (error) return setError(authErrorMessage(error));
    setSentTo(email);
  }

  if (sentTo) return <ResetLinkSent email={sentTo} />;

  return (
    <>
      <AuthHeading title="Réinitialiser le mot de passe" />
      <p className="text-sm text-muted">
        Vos données sont chiffrées avec votre mot de passe : après la réinitialisation, il faudra
        votre kit de secours pour les ouvrir.
      </p>
      <form onSubmit={onSubmit} className="space-y-3">
        <FormField label="Adresse e-mail" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            defaultValue={initialEmail}
          />
        </FormField>
        <FormError>{error}</FormError>
        <Button variant="primary" className="w-full" disabled={isPending || !captcha.ready}>
          Envoyer le lien
        </Button>
      </form>
      {captcha.widget}
      <p className="text-center text-sm text-muted">
        <BackToLogin />
      </p>
    </>
  );
}

/** The same answer whether or not the account exists: it must not reveal who has one. */
function ResetLinkSent({ email }: { email: string }) {
  return (
    <>
      <AuthHeading
        title="Consultez votre messagerie"
        subtitle={`Si ${email} correspond à un compte, un lien de réinitialisation vient d'être envoyé.`}
      />
      <p className="text-sm text-muted">
        <BackToLogin />
      </p>
    </>
  );
}

const BackToLogin = () => (
  <TextLink href="/login" variant="quiet">
    Retour à la connexion
  </TextLink>
);
