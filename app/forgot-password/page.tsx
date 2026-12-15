import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AuthShell } from "@/components/auth-shell";
import { ForgotPasswordForm } from "@/components/password-forms";
import { mailEnabled } from "@/lib/mail";
import { turnstileSiteKey } from "@/lib/auth";

export const metadata = { title: "Mot de passe oublié" };

export default async function ForgotPasswordPage({ searchParams }: PageProps<"/forgot-password">) {
  await connection(); // SMTP env is read at runtime, so never prerender at build time
  if (!mailEnabled) notFound(); // no SMTP = no way to deliver the link
  const { email } = await searchParams;
  return (
    <AuthShell>
      <ForgotPasswordForm captchaSiteKey={turnstileSiteKey} initialEmail={typeof email === "string" ? email.slice(0, 254) : ""} />
    </AuthShell>
  );
}
