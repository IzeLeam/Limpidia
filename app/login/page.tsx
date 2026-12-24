import { LoginForm } from "@/components/login-form";
import { AuthShell } from "@/components/auth-shell";
import { enabledProviders, turnstileSiteKey } from "@/lib/auth";
import { inscriptionsOuvertes } from "@/lib/inscriptions";
import { mailEnabled } from "@/lib/mail";
import { safeNext } from "@/lib/safe-next";
import { authErrorMessage } from "@/lib/auth-errors";

export const metadata = { title: "Connexion" };

// one page for sign-in and sign-up: the email decides (components/login-form.tsx)

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, reset, email, error, creer } = await searchParams;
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
        ouvert={inscriptionsOuvertes()}
        captchaSiteKey={turnstileSiteKey}
        notice={notice}
        creer={!!creer}
      />
    </AuthShell>
  );
}
