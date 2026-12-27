"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import type { SocialProvider } from "@/features/auth/auth";
import { authClient } from "@/features/auth/auth-client";
import { authErrorMessage } from "@/features/auth/auth-errors";
import { forgetKeys } from "@/features/vault/browser-key-store";
import { RecoveryKit } from "@/features/vault/components/recovery-kit";
import { unlockAfterSignIn } from "@/features/vault/components/vault-gate";

import { AuthHeading } from "./auth-shell";
import { CodeInput } from "./code-input";
import { NewPasswordField } from "./password-field";
import { useCaptcha } from "./use-captcha";

const providerLabels: Record<SocialProvider, string> = { google: "Google", github: "GitHub" };

// Official marks: Google's multicolor "G" (required as-is by its branding guidelines),
// GitHub's mark in the current text color
const providerIcons: Record<SocialProvider, React.ReactNode> = {
  google: (
    <svg viewBox="0 0 48 48" className="size-[18px]" aria-hidden>
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor" aria-hidden>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  ),
};

type Notice = { tone: "error" | "info"; text: string };
// email first, then the password (known account) or the sign-up form (new email)
type Step = "email" | "password" | "sign-up" | "verify" | "kit";

// one resend a minute; the server also limits sends to 3 per minute per IP
const RESEND_SECONDS = 60;

const linkClass = "cursor-pointer font-medium text-foreground underline-offset-4 hover:underline";

export function LoginForm({
  next,
  initialEmail = "",
  providers,
  mailEnabled,
  captchaSiteKey,
  isOpen,
  startWithSignUp,
  notice: initialNotice,
}: {
  next: string;
  initialEmail?: string;
  providers: SocialProvider[];
  mailEnabled: boolean;
  captchaSiteKey: string;
  isOpen: boolean;
  startWithSignUp: boolean; // venu d'un bouton « Commencer » : seul le titre change, l'adresse décide
  notice?: Notice;
}) {
  const router = useRouter();
  const captcha = useCaptcha(captchaSiteKey);
  const [step, setStep] = useState<Step>("email");
  // gardé jusqu'à la fin de la connexion (code compris) pour ouvrir la clé des données sans le redemander
  const passwordRef = useRef("");
  const [kit, setKit] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const [names, setNames] = useState({ first: "", last: "" });
  const [notice, setNotice] = useState<Notice | undefined>(initialNotice);
  const [pending, setPending] = useState(false);
  const [codeRound, setCodeRound] = useState(0);
  // "Resend code" waits until this time; counted from a deadline, so background tabs
  // (which throttle timers) still show the right number
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(0);
  const resendIn = Math.max(0, Math.ceil((resendAt - now) / 1000));

  useEffect(() => {
    if (!resendAt) return;
    const tick = () => {
      setNow(Date.now());
      if (Date.now() >= resendAt) clearInterval(id);
    };
    const id = setInterval(tick, 250);
    tick();
    return () => clearInterval(id);
  }, [resendAt]);

  // arriver ici veut dire être déconnecté (session expirée comprise) : la clé ouverte dans ce navigateur part avec
  useEffect(() => {
    forgetKeys();
  }, []);

  // Connecté : ouvre (ou crée au premier passage) la clé des données avec le mot de passe, puis continue.
  // En cas d'échec, la page membre la redemandera.
  async function finish() {
    setPending(true);
    const newKit = passwordRef.current
      ? await unlockAfterSignIn(passwordRef.current).catch(() => null)
      : null;
    passwordRef.current = "";
    setPending(false);
    if (newKit) {
      setKit(newKit);
      return setStep("kit");
    }
    router.push(next);
    router.refresh();
  }

  const holdResend = () => setResendAt(Date.now() + RESEND_SECONDS * 1000);

  // a code was just sent: show the code step and hold the resend for a minute
  function toVerify() {
    holdResend();
    setStep("verify");
  }

  const fail = (text: string) => setNotice({ tone: "error", text });

  // every call goes through here so the single-use captcha token is renewed after it
  async function run<T extends { error: Parameters<typeof authErrorMessage>[0] }>(
    call: () => Promise<T>,
  ) {
    setNotice(undefined);
    setPending(true);
    const result = await call();
    setPending(false);
    captcha.reset();
    if (result.error) fail(authErrorMessage(result.error));
    return result;
  }

  async function onEmail(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = String(new FormData(e.currentTarget).get("email")).trim();
    const { data, error } = await run(() =>
      authClient.identify({ email: value, fetchOptions: captcha.fetchOptions }),
    );
    if (error || !data) return;
    setEmail(value);
    setStep(data.next);
  }

  async function onPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password"));
    passwordRef.current = password;
    const { error } = await run(() =>
      authClient.signIn.email({ email, password, fetchOptions: captcha.fetchOptions }),
    );
    // right password, unverified email: the server just sent a fresh code
    if (error?.code === "EMAIL_NOT_VERIFIED") {
      setNotice(undefined);
      return toVerify();
    }
    if (error) return;
    await finish();
  }

  async function onVerify(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const otp = String(new FormData(e.currentTarget).get("code"));
    // signs in on success (autoSignInAfterVerification)
    const { error } = await run(() => authClient.emailOtp.verifyEmail({ email, otp }));
    if (error) return setCodeRound((n) => n + 1);
    await finish();
  }

  async function resendCode() {
    const { error } = await run(() =>
      authClient.emailOtp.sendVerificationOtp({
        email,
        type: "email-verification",
        fetchOptions: captcha.fetchOptions,
      }),
    );
    if (error) return;
    setCodeRound((n) => n + 1);
    holdResend();
    setNotice({ tone: "info", text: "Nouveau code envoyé." });
  }

  async function onSignUp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const firstName = String(f.get("firstName")).trim();
    const lastName = String(f.get("lastName")).trim();
    const { data, error } = await run(() =>
      authClient.signUp.email({
        email,
        password: (passwordRef.current = String(f.get("password"))),
        // the server derives name from these two (lib/auth.ts hook)
        name: `${firstName} ${lastName}`,
        firstName,
        lastName,
        fetchOptions: captcha.fetchOptions,
      }),
    );
    if (error) return;
    // no session token = email verification required before signing in
    if (!data?.token) return toVerify();
    await finish();
  }

  async function social(provider: SocialProvider) {
    setNotice(undefined);
    setPending(true);
    const { error } = await authClient.signIn.social({
      provider,
      callbackURL: next,
      errorCallbackURL: "/login",
    });
    // on success the browser is already navigating to the provider
    if (error) {
      setPending(false);
      fail(authErrorMessage(error));
    }
  }

  function changeEmail() {
    setNotice(undefined);
    setStep("email");
  }

  const disabled = pending || !captcha.ready;

  const noticeEl = notice && (
    <p role="alert" className={`text-sm ${notice.tone === "error" ? "text-danger" : "text-muted"}`}>
      {notice.text}
    </p>
  );

  // Shown on the password and sign-up steps; the hidden username field lets
  // password managers save and fill the right account.
  const emailRow = (
    <div className="flex items-center justify-between gap-3 rounded-[3px] border border-line bg-surface px-3 py-2.5 text-[15px]">
      <span className="truncate">{email}</span>
      <button type="button" className={`${linkClass} shrink-0 text-muted`} onClick={changeEmail}>
        Modifier
      </button>
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
    </div>
  );

  return (
    <>
      {step === "email" && (
        <>
          <AuthHeading title={startWithSignUp ? "Créer votre compte" : "Se connecter"} />
          {providers.length > 0 && (
            <>
              <div className="grid gap-3">
                {providers.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className="btn"
                    disabled={pending}
                    onClick={() => social(p)}
                  >
                    {providerIcons[p]}
                    Continuer avec {providerLabels[p]}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3 text-sm text-muted">
                <span className="h-px flex-1 bg-rule" />
                ou
                <span className="h-px flex-1 bg-rule" />
              </div>
            </>
          )}
          <form onSubmit={onEmail} className="space-y-3">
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
                maxLength={254}
                defaultValue={email}
                autoFocus
                className="input"
              />
            </div>
            {noticeEl}
            <button disabled={disabled} className="btn btn-primary w-full">
              Continuer
            </button>
          </form>
        </>
      )}

      {step === "password" && (
        <>
          <AuthHeading title="Bon retour" />
          <form onSubmit={onPassword} className="space-y-3">
            {emailRow}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-medium">
                  Mot de passe
                </label>
                {mailEnabled && (
                  <Link
                    href={`/forgot-password?email=${encodeURIComponent(email)}`}
                    className="text-sm text-muted underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Mot de passe oublié ?
                  </Link>
                )}
              </div>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                autoFocus
                className="input"
              />
            </div>
            {noticeEl}
            <button disabled={disabled} className="btn btn-primary w-full">
              Se connecter
            </button>
          </form>
        </>
      )}

      {step === "sign-up" && (
        <>
          <AuthHeading
            title="Créer votre compte"
            subtitle={
              isOpen
                ? "Le dossier et son calcul sont gratuits."
                : "Inscription réservée aux adresses invitées."
            }
          />
          <form onSubmit={onSignUp} className="space-y-3">
            {emailRow}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="firstName" className="text-sm font-medium">
                  Prénom
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  autoComplete="given-name"
                  required
                  maxLength={100}
                  autoFocus
                  onChange={(e) => setNames({ ...names, first: e.target.value })}
                  className="input"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="lastName" className="text-sm font-medium">
                  Nom
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  autoComplete="family-name"
                  required
                  maxLength={100}
                  onChange={(e) => setNames({ ...names, last: e.target.value })}
                  className="input"
                />
              </div>
            </div>
            <NewPasswordField userInputs={[email, names.first, names.last]} />
            {noticeEl}
            <button disabled={disabled} className="btn btn-primary w-full">
              Créer le compte
            </button>
          </form>
        </>
      )}

      {step === "verify" && (
        <>
          <AuthHeading title="Consultez votre messagerie" subtitle={`Code envoyé à ${email}`} />
          <form onSubmit={onVerify} className="space-y-3">
            {/* key: a wrong or replaced code clears the boxes */}
            <CodeInput key={codeRound} disabled={pending} />
            {noticeEl}
            <button disabled={pending} className="btn btn-primary w-full">
              Vérifier
            </button>
          </form>
          <p className="text-center text-sm">
            <button
              type="button"
              className={`${linkClass} text-muted tabular-nums disabled:cursor-not-allowed disabled:no-underline disabled:opacity-60`}
              disabled={disabled || resendIn > 0}
              onClick={resendCode}
            >
              {resendIn > 0 ? `Renvoyer le code dans ${resendIn} s` : "Renvoyer le code"}
            </button>
          </p>
        </>
      )}

      {step === "kit" && (
        <RecoveryKit
          kit={kit}
          onContinue={() => {
            router.push(next);
            router.refresh();
          }}
        />
      )}

      {/* kept outside the steps so the widget survives step changes */}
      {captcha.widget}
    </>
  );
}
