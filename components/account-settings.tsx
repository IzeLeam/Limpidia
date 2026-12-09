"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";

export function ChangePasswordForm() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "ok"; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const newPassword = String(f.get("new"));
    if (newPassword !== String(f.get("confirm"))) return setMessage({ tone: "error", text: "Passwords don't match" });
    setPending(true);
    setMessage(null);
    const { error } = await authClient.changePassword({
      currentPassword: String(f.get("current")),
      newPassword,
      revokeOtherSessions: true,
    });
    setPending(false);
    if (error) return setMessage({ tone: "error", text: authErrorMessage(error) });
    form.reset();
    setMessage({ tone: "ok", text: "Password updated. Your other sessions were signed out." });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="space-y-1.5">
        <label htmlFor="current" className="text-sm font-medium">Current password</label>
        <input id="current" name="current" type="password" autoComplete="current-password" required className="input" />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="new" className="text-sm font-medium">New password</label>
        <input id="new" name="new" type="password" autoComplete="new-password" required minLength={8} aria-describedby="new-hint" className="input" />
        <p id="new-hint" className="text-xs text-muted">At least 8 characters.</p>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="confirm" className="text-sm font-medium">Confirm new password</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" required minLength={8} className="input" />
      </div>
      {message && (
        <p role={message.tone === "error" ? "alert" : "status"} className={`text-sm ${message.tone === "error" ? "text-danger" : "text-muted"}`}>
          {message.text}
        </p>
      )}
      <button className="btn" disabled={pending}>Update password</button>
    </form>
  );
}

const CONFIRM_WORD = "delete";

// OAuth-only accounts have no password to re-enter; Better Auth then requires a fresh session instead
export function DeleteAccount({ hasPassword }: { hasPassword: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [word, setWord] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");
    const password = hasPassword ? String(new FormData(e.currentTarget).get("password")) : undefined;
    const { error } = await authClient.deleteUser(password ? { password } : {});
    if (error) {
      setPending(false);
      return setError(authErrorMessage(error));
    }
    router.push("/");
    router.refresh();
  }

  if (!open) {
    return (
      <button type="button" className="btn text-danger" onClick={() => setOpen(true)}>
        Delete account
      </button>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <p className="text-sm text-muted">Your account and its data are permanently deleted. Any subscription is cancelled.</p>
      {hasPassword && (
        <div className="space-y-1.5">
          <label htmlFor="delete-password" className="text-sm font-medium">Password</label>
          <input id="delete-password" name="password" type="password" autoComplete="current-password" required className="input" />
        </div>
      )}
      <div className="space-y-1.5">
        <label htmlFor="delete-word" className="text-sm font-medium">
          Type <span className="font-mono">{CONFIRM_WORD}</span> to confirm
        </label>
        <input id="delete-word" value={word} onChange={(e) => setWord(e.target.value)} autoComplete="off" className="input" />
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <div className="flex gap-2">
        <button className="btn text-danger" disabled={pending || word.trim().toLowerCase() !== CONFIRM_WORD}>
          Delete permanently
        </button>
        <button type="button" className="btn" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}
