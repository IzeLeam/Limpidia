import { turnstileSiteKey } from "@/features/auth/auth";
import { authErrorMessage } from "@/features/auth/auth-errors";
import { LoginForm } from "@/features/auth/components/login-form";
import type { Notice } from "@/features/auth/components/use-auth-request";
import { safeNext } from "@/features/auth/safe-next";
import { isSignUpOpen } from "@/features/auth/sign-up-access";
import { enabledProviders } from "@/features/auth/social-providers";
import { mailEnabled } from "@/lib/email/mailer";

export const metadata = {
  title: "Connexion",
  description: "Connectez-vous à Limpidia ou créez un compte gratuit pour calculer votre impôt.",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, reset, email, error, signup } = await searchParams;
  return (
    <LoginForm
      next={safeNext(typeof next === "string" ? next : undefined)}
      initialEmail={typeof email === "string" ? email.slice(0, 200) : ""}
      providers={enabledProviders}
      mailEnabled={mailEnabled}
      isSignUpOpen={isSignUpOpen()}
      captchaSiteKey={turnstileSiteKey}
      notice={noticeFor(error, reset)}
      startWithSignUp={!!signup}
    />
  );
}

type Param = string | string[] | undefined;

/** `error`: back from a refused Google or GitHub sign-in (address not invited...). `reset`: password just changed. */
function noticeFor(error: Param, reset: Param): Notice | undefined {
  if (typeof error === "string") return { tone: "error", text: authErrorMessage({ code: error }) };
  if (reset) return { tone: "info", text: "Mot de passe modifié. Connectez-vous avec le nouveau." };
}
