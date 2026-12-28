import type { ReactNode, SubmitEvent } from "react";

import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/features/auth/auth-client";

import { AuthHeading } from "./auth-heading";
import { AuthNotice } from "./auth-notice";
import type { AuthRequest } from "./use-auth-request";

/** First step for everyone: the server says whether this address has an account. `children`: the other ways to sign in. */
export function EmailStep({
  title,
  initialEmail,
  request,
  onIdentified,
  children,
}: {
  title: string;
  initialEmail: string;
  request: AuthRequest;
  onIdentified: (email: string, next: "password" | "sign-up") => void;
  children: ReactNode;
}) {
  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email")).trim();
    const { data } = await request.run(() =>
      authClient.identify({ email, fetchOptions: request.fetchOptions }),
    );
    if (data) onIdentified(email, data.next);
  }

  return (
    <>
      <AuthHeading title={title} />
      {children}
      <form onSubmit={onSubmit} className="space-y-3">
        <FormField label="Adresse e-mail" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            maxLength={254}
            defaultValue={initialEmail}
            autoFocus
          />
        </FormField>
        <AuthNotice notice={request.notice} />
        <Button variant="primary" className="w-full" disabled={request.disabled}>
          Continuer
        </Button>
      </form>
    </>
  );
}
