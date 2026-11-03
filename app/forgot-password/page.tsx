import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AuthShell } from "@/components/auth-shell";
import { ForgotPasswordForm } from "@/components/password-forms";
import { mailEnabled } from "@/lib/mail";

export const metadata = { title: "Forgot password" };

export default async function ForgotPasswordPage() {
  await connection(); // SMTP env is read at runtime, so never prerender at build time
  if (!mailEnabled) notFound(); // no SMTP = no way to deliver the link
  return (
    <AuthShell>
      <ForgotPasswordForm />
    </AuthShell>
  );
}
