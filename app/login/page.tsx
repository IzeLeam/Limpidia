import { LoginForm } from "@/components/login-form";
import { AuthShell } from "@/components/auth-shell";
import { enabledProviders, turnstileSiteKey } from "@/lib/auth";
import { mailEnabled } from "@/lib/mail";
import { safeNext } from "@/lib/safe-next";

export const metadata = { title: "Sign in" };

// one page for sign-in and sign-up: the email decides (components/login-form.tsx)

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, error, reset, email } = await searchParams;
  // a failed email verification link redirects here with ?error=<code>
  const notice = error
    ? { tone: "error" as const, text: "This link is invalid or has expired. Sign in to receive a new one." }
    : reset
      ? { tone: "info" as const, text: "Password updated. Sign in with your new password." }
      : undefined;
  return (
    <AuthShell>
      <LoginForm
        next={safeNext(typeof next === "string" ? next : undefined)}
        initialEmail={typeof email === "string" ? email.slice(0, 200) : ""}
        providers={enabledProviders}
        mailEnabled={mailEnabled}
        captchaSiteKey={turnstileSiteKey}
        notice={notice}
      />
    </AuthShell>
  );
}
