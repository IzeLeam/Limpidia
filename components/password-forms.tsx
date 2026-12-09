"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";
import { AuthHeading } from "@/components/auth-shell";

const linkClass = "font-medium text-foreground underline-offset-4 hover:underline";

export function ForgotPasswordForm() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setPending(true);
    const email = String(new FormData(e.currentTarget).get("email")).trim();
    const { error } = await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });
    setPending(false);
    if (error) return setError(authErrorMessage(error));
    setSentTo(email);
  }

  if (sentTo) {
    return (
      <>
        {/* same answer whether or not the account exists (no email enumeration) */}
        <AuthHeading
          title="Check your inbox"
          subtitle={`If an account exists for ${sentTo}, we sent a link to reset your password.`}
        />
        <p className="text-sm text-muted">
          <Link href="/login" className={linkClass}>Back to sign in</Link>
        </p>
      </>
    );
  }

  return (
    <>
      <AuthHeading title="Forgot your password?" subtitle="We'll email you a link to choose a new one." />
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-medium">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required className="input" />
        </div>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button disabled={pending} className="btn btn-primary w-full">Send reset link</button>
      </form>
      <p className="text-center text-sm text-muted">
        <Link href="/login" className={linkClass}>Back to sign in</Link>
      </p>
    </>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  if (!token) {
    return (
      <>
        <AuthHeading title="Link expired" subtitle="This reset link is invalid, expired or was already used." />
        <p className="text-sm text-muted">
          <Link href="/forgot-password" className={linkClass}>Request a new link</Link>
        </p>
      </>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    const newPassword = String(f.get("password"));
    if (newPassword !== String(f.get("confirm"))) return setError("Passwords don't match");
    setPending(true);
    const { error } = await authClient.resetPassword({ newPassword, token });
    setPending(false);
    if (error) return setError(authErrorMessage(error));
    router.push("/login?reset=1");
  }

  return (
    <>
      <AuthHeading title="Choose a new password" subtitle="You'll be signed out of your other sessions." />
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="space-y-1.5">
          <label htmlFor="password" className="text-sm font-medium">New password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} aria-describedby="password-hint" className="input" />
          <p id="password-hint" className="text-xs text-muted">At least 8 characters.</p>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="confirm" className="text-sm font-medium">Confirm password</label>
          <input id="confirm" name="confirm" type="password" autoComplete="new-password" required minLength={8} className="input" />
        </div>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button disabled={pending} className="btn btn-primary w-full">Update password</button>
      </form>
    </>
  );
}
