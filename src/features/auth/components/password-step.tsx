import type { SubmitEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TextLink } from "@/components/ui/text-link";
import { authClient } from "@/features/auth/auth-client";

import { AccountEmail } from "./account-email";
import { AuthHeading } from "./auth-heading";
import { AuthNotice } from "./auth-notice";
import type { AuthRequest } from "./use-auth-request";

/** For an address that has an account. */
export function PasswordStep({
  email,
  canResetPassword,
  request,
  onChangeEmail,
  onSignedIn,
  onUnverified,
}: {
  email: string;
  canResetPassword: boolean;
  request: AuthRequest;
  onChangeEmail: () => void;
  onSignedIn: (password: string) => Promise<void>;
  /** Right password, but the address was never confirmed: the server has just sent a new code. */
  onUnverified: (password: string) => void;
}) {
  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password"));
    const { error } = await request.run(() =>
      authClient.signIn.email({ email, password, fetchOptions: request.fetchOptions }),
    );
    if (error?.code === "EMAIL_NOT_VERIFIED") {
      request.setNotice(undefined);
      return onUnverified(password);
    }
    if (!error) await onSignedIn(password);
  }

  return (
    <>
      <AuthHeading title="Bon retour" />
      <form onSubmit={onSubmit} className="space-y-3">
        <AccountEmail email={email} onChange={onChangeEmail} />
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium">
              Mot de passe
            </label>
            {canResetPassword && (
              <TextLink
                href={`/forgot-password?email=${encodeURIComponent(email)}`}
                variant="quiet"
                className="text-sm font-normal text-muted hover:text-foreground"
              >
                Mot de passe oublié ?
              </TextLink>
            )}
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            autoFocus
          />
        </div>
        <AuthNotice notice={request.notice} />
        <Button variant="primary" className="w-full" disabled={request.disabled}>
          Se connecter
        </Button>
      </form>
    </>
  );
}
