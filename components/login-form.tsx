"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import type { SocialProvider } from "@/lib/auth";

const providerLabels: Record<SocialProvider, string> = { google: "Google", github: "GitHub" };

export function LoginForm({
  next,
  initialMode = "signin",
  providers,
}: {
  next: string;
  initialMode?: "signin" | "signup";
  providers: SocialProvider[];
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setPending(true);
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    const password = String(f.get("password"));
    const { error } =
      mode === "signin"
        ? await authClient.signIn.email({ email, password })
        : await authClient.signUp.email({
            email,
            password,
            name: String(f.get("name") || email),
          });
    setPending(false);
    if (error) return setError(error.message ?? "Something went wrong");
    router.push(next);
    router.refresh();
  }

  async function social(provider: SocialProvider) {
    setError("");
    setPending(true);
    const { error } = await authClient.signIn.social({ provider, callbackURL: next });
    // on success the browser is already navigating to the provider
    if (error) {
      setPending(false);
      setError(error.message ?? "Something went wrong");
    }
  }

  return (
    <div className="w-full space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">
          {mode === "signin" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="text-sm text-muted">
          {mode === "signin" ? "Sign in to continue." : "Start in less than a minute."}
        </p>
      </div>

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
          <input id="email" name="email" type="email" autoComplete="email" required className="input" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="password" className="text-sm font-medium">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            required
            minLength={8}
            className="input"
          />
        </div>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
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
            setError("");
            setMode(mode === "signin" ? "signup" : "signin");
          }}
        >
          {mode === "signin" ? "Sign up" : "Sign in"}
        </button>
      </p>
    </div>
  );
}
