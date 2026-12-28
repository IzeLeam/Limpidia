"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import type { SocialProvider } from "@/features/auth/social-providers";
import { forgetKeys } from "@/features/vault/browser-key-store";
import { RecoveryKit } from "@/features/vault/components/recovery-kit";
import { unlockAfterSignIn } from "@/features/vault/unlock-after-sign-in";

import { EmailStep } from "./email-step";
import { PasswordStep } from "./password-step";
import { SignUpStep } from "./sign-up-step";
import { SocialSignIn } from "./social-sign-in";
import { type Notice, useAuthRequest } from "./use-auth-request";
import { VerifyStep } from "./verify-step";

type Step =
  /** The email, then the password (known address) or the sign-up form (new one), then the code sent by email. */
  | { name: "email" | "password" | "sign-up" | "verify" }
  /** Signed in for the first time: the recovery kit is shown this one time. */
  | { name: "recovery-kit"; kit: string };

/** One page to sign in and to sign up: the email decides. Moves from step to step, then opens the member's data. */
export function LoginForm({
  next,
  initialEmail,
  providers,
  mailEnabled,
  captchaSiteKey,
  isSignUpOpen,
  startWithSignUp,
  notice,
}: {
  /** Where to land once signed in. */
  next: string;
  initialEmail: string;
  providers: SocialProvider[];
  mailEnabled: boolean;
  captchaSiteKey: string;
  isSignUpOpen: boolean;
  /** From a "Commencer" button. Only the title changes: the email still decides. */
  startWithSignUp: boolean;
  notice?: Notice;
}) {
  const router = useRouter();
  const request = useAuthRequest(captchaSiteKey, notice);
  const [step, setStep] = useState<Step>({ name: "email" });
  const [email, setEmail] = useState(initialEmail);
  // Kept until the end of the sign-in (code included), to open the data key without asking for it again
  const password = useRef("");

  // Being here means being signed out, or an expired session: the key opened in this browser goes too
  useEffect(() => {
    forgetKeys();
  }, []);

  function enterSite() {
    router.push(next);
    router.refresh();
  }

  /** Opens the data key with the password, or creates it on the first visit. On failure the member pages ask again. */
  async function finishSignIn() {
    request.setIsPending(true);
    const kit = password.current
      ? await unlockAfterSignIn(password.current).catch(() => null)
      : null;
    password.current = "";
    request.setIsPending(false);
    if (kit) return setStep({ name: "recovery-kit", kit });
    enterSite();
  }

  // Shared by the two steps that ask for a password
  const accountStep = {
    email,
    request,
    onChangeEmail: () => {
      request.setNotice(undefined);
      setStep({ name: "email" });
    },
    onSignedIn: (typedPassword: string) => {
      password.current = typedPassword;
      return finishSignIn();
    },
    onUnverified: (typedPassword: string) => {
      password.current = typedPassword;
      setStep({ name: "verify" });
    },
  };

  return (
    <>
      {step.name === "email" && (
        <EmailStep
          title={startWithSignUp ? "Créer votre compte" : "Se connecter"}
          initialEmail={email}
          request={request}
          onIdentified={(identifiedEmail, nextStep) => {
            setEmail(identifiedEmail);
            setStep({ name: nextStep });
          }}
        >
          <SocialSignIn providers={providers} next={next} request={request} />
        </EmailStep>
      )}
      {step.name === "password" && <PasswordStep canResetPassword={mailEnabled} {...accountStep} />}
      {step.name === "sign-up" && <SignUpStep isSignUpOpen={isSignUpOpen} {...accountStep} />}
      {step.name === "verify" && (
        <VerifyStep email={email} request={request} onSignedIn={finishSignIn} />
      )}
      {step.name === "recovery-kit" && <RecoveryKit kit={step.kit} onContinue={enterSite} />}

      {/* kept outside the steps so the widget survives step changes */}
      {request.captchaWidget}
    </>
  );
}
