import { LoginForm } from "@/features/auth/components/login-form";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { enabledProviders, turnstileSiteKey } from "@/features/auth/auth";
import { isSignUpOpen } from "@/features/auth/sign-up-access";
import { mailEnabled } from "@/features/billing/emails";
import { safeNext } from "@/features/auth/safe-next";
import { authErrorMessage } from "@/features/auth/auth-errors";

export const metadata = { title: "Connexion" };

// one page for sign-in and sign-up: the email decides (components/login-form.tsx)

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, reset, email, error, createVault } = await searchParams;
  // error : retour d'une connexion Google ou GitHub refusée (adresse non invitée, par exemple)
  const notice = typeof error === "string" ? { tone: "error" as const, text: authErrorMessage({ code: error }) }
    : reset ? { tone: "info" as const, text: "Mot de passe modifié. Connectez-vous avec le nouveau." } : undefined;
  return (
    <AuthShell>
      <LoginForm
        next={safeNext(typeof next === "string" ? next : undefined)}
        initialEmail={typeof email === "string" ? email.slice(0, 200) : ""}
        providers={enabledProviders}
        mailEnabled={mailEnabled}
        isOpen={isSignUpOpen()}
        captchaSiteKey={turnstileSiteKey}
        notice={notice}
        createVault={!!createVault}
      />
    </AuthShell>
  );
}
