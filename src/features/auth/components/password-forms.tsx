"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { authClient } from "@/features/auth/auth-client";
import { authErrorMessage } from "@/features/auth/auth-errors";

import { AuthHeading } from "./auth-shell";
import { NewPasswordField } from "./password-field";
import { useCaptcha } from "./use-captcha";

const linkClass = "font-medium text-foreground underline-offset-4 hover:underline";

export function ForgotPasswordForm({
  initialEmail = "",
  captchaSiteKey,
}: {
  initialEmail?: string;
  captchaSiteKey: string;
}) {
  const captcha = useCaptcha(captchaSiteKey);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setPending(true);
    const email = String(new FormData(e.currentTarget).get("email")).trim();
    const { error } = await authClient.requestPasswordReset({
      email,
      redirectTo: "/reset-password",
      fetchOptions: captcha.fetchOptions,
    });
    setPending(false);
    captcha.reset();
    if (error) return setError(authErrorMessage(error));
    setSentTo(email);
  }

  if (sentTo) {
    return (
      <>
        {/* same answer whether or not the account exists (no email enumeration) */}
        <AuthHeading
          title="Consultez votre messagerie"
          subtitle={`Si ${sentTo} correspond à un compte, un lien de réinitialisation vient d'être envoyé.`}
        />
        <p className="text-sm text-muted">
          <Link href="/login" className={linkClass}>
            Retour à la connexion
          </Link>
        </p>
      </>
    );
  }

  return (
    <>
      <AuthHeading title="Réinitialiser le mot de passe" />
      <p className="text-sm text-muted">
        Vos données sont chiffrées avec votre mot de passe : après la réinitialisation, il faudra
        votre kit de secours pour les ouvrir.
      </p>
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-medium">
            Adresse e-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            defaultValue={initialEmail}
            className="input"
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <button disabled={pending || !captcha.ready} className="btn btn-primary w-full">
          Envoyer le lien
        </button>
      </form>
      {captcha.widget}
      <p className="text-center text-sm text-muted">
        <Link href="/login" className={linkClass}>
          Retour à la connexion
        </Link>
      </p>
    </>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  if (!token) {
    return (
      <>
        <AuthHeading title="Lien expiré" />
        <p className="text-sm text-muted">
          <Link href="/forgot-password" className={linkClass}>
            Demander un nouveau lien
          </Link>
        </p>
      </>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    const newPassword = String(f.get("password"));
    if (newPassword !== String(f.get("confirm")))
      return setError("Les mots de passe ne correspondent pas.");
    setPending(true);
    const { error } = await authClient.resetPassword({ newPassword, token });
    setPending(false);
    if (error) return setError(authErrorMessage(error));
    router.push("/login?reset=1");
  }

  return (
    <>
      <AuthHeading title="Choisir un nouveau mot de passe" />
      <form onSubmit={onSubmit} className="space-y-3">
        <NewPasswordField label="Nouveau mot de passe" />
        <div className="space-y-1.5">
          <label htmlFor="confirm" className="text-sm font-medium">
            Confirmer le mot de passe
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
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <button disabled={pending} className="btn btn-primary w-full">
          Enregistrer le mot de passe
        </button>
      </form>
    </>
  );
}
