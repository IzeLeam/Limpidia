import { notFound } from "next/navigation";
import { connection } from "next/server";

import { ExpiredResetLink } from "@/features/auth/components/expired-reset-link";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { mailEnabled } from "@/lib/email/mailer";

export const metadata = { title: "Nouveau mot de passe", robots: { index: false } };

/**
 * The emailed link goes through /api/auth/reset-password/:token, which redirects here with ?token=... (valid) or
 * ?error=INVALID_TOKEN (expired or already used).
 */
export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  await connection(); // SMTP env is read at runtime, so never prerender at build time
  if (!mailEnabled) notFound();
  const { token, error } = await searchParams;
  if (error || typeof token !== "string" || !token) return <ExpiredResetLink />;
  return <ResetPasswordForm token={token} />;
}
