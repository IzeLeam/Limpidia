import { type SubmitEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { NewPasswordField } from "@/components/ui/new-password-field";
import { authClient } from "@/features/auth/auth-client";

import { AccountEmail } from "./account-email";
import { AuthHeading } from "./auth-heading";
import { AuthNotice } from "./auth-notice";
import type { AuthRequest } from "./use-auth-request";

/** For an address without an account. */
export function SignUpStep({
  email,
  isSignUpOpen,
  request,
  onChangeEmail,
  onSignedIn,
  onUnverified,
}: {
  email: string;
  isSignUpOpen: boolean;
  request: AuthRequest;
  onChangeEmail: () => void;
  onSignedIn: (password: string) => Promise<void>;
  /** The account exists, and waits for the code sent to its address. */
  onUnverified: (password: string) => void;
}) {
  // Followed as they are typed: a password must not be built on them
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    const names = {
      firstName: String(form.get("firstName")).trim(),
      lastName: String(form.get("lastName")).trim(),
    };
    const { data, error } = await request.run(() =>
      authClient.signUp.email({
        email,
        password,
        // the server derives it again from the other two (features/auth/password-hook.ts)
        name: `${names.firstName} ${names.lastName}`,
        ...names,
        fetchOptions: request.fetchOptions,
      }),
    );
    if (error) return;
    // no session token: the address must be verified before signing in
    if (!data?.token) return onUnverified(password);
    await onSignedIn(password);
  }

  return (
    <>
      <AuthHeading
        title="Créer votre compte"
        subtitle={
          isSignUpOpen
            ? "Le dossier et son calcul sont gratuits."
            : "Inscription réservée aux adresses invitées."
        }
      />
      <form onSubmit={onSubmit} className="space-y-3">
        <AccountEmail email={email} onChange={onChangeEmail} />
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Prénom" htmlFor="firstName">
            <Input
              id="firstName"
              name="firstName"
              autoComplete="given-name"
              required
              maxLength={100}
              autoFocus
              onChange={(event) => setFirstName(event.target.value)}
            />
          </FormField>
          <FormField label="Nom" htmlFor="lastName">
            <Input
              id="lastName"
              name="lastName"
              autoComplete="family-name"
              required
              maxLength={100}
              onChange={(event) => setLastName(event.target.value)}
            />
          </FormField>
        </div>
        <NewPasswordField userInputs={[email, firstName, lastName]} />
        <AuthNotice notice={request.notice} />
        <Button variant="primary" className="w-full" disabled={request.disabled}>
          Créer le compte
        </Button>
      </form>
    </>
  );
}
