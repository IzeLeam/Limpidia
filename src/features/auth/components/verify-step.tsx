import { type SubmitEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { TextButton } from "@/components/ui/text-button";
import { authClient } from "@/features/auth/auth-client";

import { AuthHeading } from "./auth-heading";
import { AuthNotice } from "./auth-notice";
import { CodeInput } from "./code-input";
import type { AuthRequest } from "./use-auth-request";
import { useCooldown } from "./use-cooldown";

// The server also limits sends to 3 per minute per IP
const RESEND_SECONDS = 60;

/** The code sent by email confirms the address and signs in. Shown just after a code was sent. */
export function VerifyStep({
  email,
  request,
  onSignedIn,
}: {
  email: string;
  request: AuthRequest;
  onSignedIn: () => Promise<void>;
}) {
  const [secondsLeft, restartCooldown] = useCooldown(RESEND_SECONDS);
  const [codeRound, setCodeRound] = useState(0);
  const clearCode = () => setCodeRound((round) => round + 1);

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const otp = String(new FormData(event.currentTarget).get("code"));
    const { error } = await request.run(() => authClient.emailOtp.verifyEmail({ email, otp }));
    if (error) return clearCode();
    await onSignedIn();
  }

  async function resendCode() {
    const { error } = await request.run(() =>
      authClient.emailOtp.sendVerificationOtp({
        email,
        type: "email-verification",
        fetchOptions: request.fetchOptions,
      }),
    );
    if (error) return;
    clearCode();
    restartCooldown();
    request.setNotice({ tone: "info", text: "Nouveau code envoyé." });
  }

  return (
    <>
      <AuthHeading title="Consultez votre messagerie" subtitle={`Code envoyé à ${email}`} />
      <form onSubmit={onSubmit} className="space-y-3">
        {/* key: a wrong or replaced code clears the boxes */}
        <CodeInput key={codeRound} disabled={request.isPending} />
        <AuthNotice notice={request.notice} />
        <Button variant="primary" className="w-full" disabled={request.isPending}>
          Vérifier
        </Button>
      </form>
      <p className="text-center text-sm">
        <TextButton
          className="text-muted tabular-nums disabled:cursor-not-allowed disabled:no-underline disabled:opacity-60"
          disabled={request.disabled || secondsLeft > 0}
          onClick={resendCode}
        >
          {secondsLeft > 0 ? `Renvoyer le code dans ${secondsLeft} s` : "Renvoyer le code"}
        </TextButton>
      </p>
    </>
  );
}
