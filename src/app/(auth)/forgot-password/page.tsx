import { notFound } from "next/navigation";
import { connection } from "next/server";

import { turnstileSiteKey } from "@/features/auth/auth";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";
import { mailEnabled } from "@/lib/email/mailer";

export const metadata = { title: "Mot de passe oublié", robots: { index: false } };

export default async function ForgotPasswordPage({ searchParams }: PageProps<"/forgot-password">) {
  await connection(); // SMTP env is read at runtime, so never prerender at build time
  if (!mailEnabled) notFound(); // no SMTP = no way to deliver the link
  const { email } = await searchParams;
  return (
    <ForgotPasswordForm
      captchaSiteKey={turnstileSiteKey}
      initialEmail={typeof email === "string" ? email.slice(0, 254) : ""}
    />
  );
}
