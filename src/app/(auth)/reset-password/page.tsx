import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { ResetPasswordForm } from "@/features/auth/components/password-forms";
import { mailEnabled } from "@/features/billing/emails";

// The emailed link goes through /api/auth/reset-password/:token, which redirects here
// with ?token=... (valid) or ?error=INVALID_TOKEN (expired / already used).
export const metadata = { title: "Nouveau mot de passe" };

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  await connection(); // SMTP env is read at runtime, so never prerender at build time
  if (!mailEnabled) notFound();
  const { token, error } = await searchParams;
  return (
    <AuthShell>
      <ResetPasswordForm token={!error && typeof token === "string" ? token : ""} />
    </AuthShell>
  );
}
