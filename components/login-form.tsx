"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";
import type { SocialProvider } from "@/lib/auth";
import { AuthHeading } from "@/components/auth-shell";

const providerLabels: Record<SocialProvider, string> = { google: "Google", github: "GitHub" };

type Notice = { tone: "error" | "info"; text: string };

export function LoginForm({
  next,
  initialMode = "signin",
  initialEmail = "",
  providers,
  mailEnabled,
  notice: initialNotice,
}: {
  next: string;
  initialMode?: "signin" | "signup";
  initialEmail?: string;
  providers: SocialProvider[];
  mailEnabled: boolean;
  notice?: Notice;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [notice, setNotice] = useState<Notice | undefined>(initialNotice);
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState(""); // set once a verification email went out after sign-up

  const fail = (text: string) => setNotice({ tone: "error", text });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNotice(undefined);
    setPending(true);
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim();
    const password = String(f.get("password"));

    if (mode === "signin") {
      const { error } = await authClient.signIn.email({ email, password });
      setPending(false);
      if (error) return fail(authErrorMessage(error));
    } else {
      const { data, error } = await authClient.signUp.email({
        email,
        password,
        name: String(f.get("name") || "").trim() || email.split("@")[0],
        // where the verification link lands; once signed in, the proxy forwards to `next`
        callbackURL: `/login?next=${encodeURIComponent(next)}`,
      });
      setPending(false);
      if (error) return fail(authErrorMessage(error));
      // no session token = email verification required before signing in
      if (!data?.token) return setSentTo(email);
    }
    router.push(next);
    router.refresh();
  }

  async function social(provider: SocialProvider) {
    setNotice(undefined);
    setPending(true);
    const { error } = await authClient.signIn.social({ provider, callbackURL: next });
    // on success the browser is already navigating to the provider
    if (error) {
      setPending(false);
      fail(authErrorMessage(error));
    }
  }

  if (sentTo) {
    return (
      <>
        <AuthHeading
          title="Check your inbox"
          subtitle={`We sent a verification link to ${sentTo}. Open it to activate your account.`}
        />
        <p className="text-sm text-muted">
          Nothing after a few minutes? Check your spam folder, or{" "}
          <button
            type="button"
            className="cursor-pointer font-medium text-foreground underline-offset-4 hover:underline"
            onClick={() => {
              setSentTo("");
              setMode("signin");
            }}
          >
            sign in
          </button>{" "}
          to get a new link.
        </p>
      </>
    );
  }

  return (
    <>
      <AuthHeading
        title={mode === "signin" ? "Welcome back" : "Create your account"}
        subtitle={mode === "signin" ? "Sign in to continue." : "Start in less than a minute."}
      />

      {providers.length > 0 && (
        <>
          <div className={`grid gap-3 ${providers.length > 1 ? "grid-cols-2" : ""}`}>
            {providers.map((p) => (
              <button key={p} type="button" className="btn" disabled={pending} onClick={() => social(p)}>
                {providerLabels[p]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-muted">
            <span className="h-px flex-1 bg-line" />
            or
            <span className="h-px flex-1 bg-line" />
          </div>
        </>
      )}

      <form onSubmit={onSubmit} className="space-y-3">
        {mode === "signup" && (
          <div className="space-y-1.5">
            <label htmlFor="name" className="text-sm font-medium">Name</label>
            <input id="name" name="name" autoComplete="name" className="input" />
          </div>
        )}
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-medium">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required defaultValue={initialEmail} className="input" />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium">Password</label>
            {mode === "signin" && mailEnabled && (
              <Link href="/forgot-password" className="text-sm text-muted underline-offset-4 hover:text-foreground hover:underline">
                Forgot password?
              </Link>
            )}
          </div>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            required
            minLength={8}
            aria-describedby={mode === "signup" ? "password-hint" : undefined}
            className="input"
          />
          {mode === "signup" && <p id="password-hint" className="text-xs text-muted">At least 8 characters.</p>}
        </div>
        {notice && (
          <p role="alert" className={`text-sm ${notice.tone === "error" ? "text-danger" : "text-muted"}`}>
            {notice.text}
          </p>
        )}
        <button disabled={pending} className="btn btn-primary w-full">
          {mode === "signin" ? "Sign in" : "Create account"}
        </button>
      </form>

      <p className="text-center text-sm text-muted">
        {mode === "signin" ? "No account?" : "Already registered?"}{" "}
        <button
          type="button"
          className="cursor-pointer font-medium text-foreground underline-offset-4 hover:underline"
          onClick={() => {
            setNotice(undefined);
            setMode(mode === "signin" ? "signup" : "signin");
          }}
        >
          {mode === "signin" ? "Sign up" : "Sign in"}
        </button>
      </p>
    </>
  );
}
