"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function AdminUserActions({
  userId,
  role,
  isSelf,
}: {
  userId: string;
  role: string;
  isSelf: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action: () => Promise<{ error: { message?: string } | null }>) {
    setBusy(true);
    setError("");
    const { error } = await action();
    setBusy(false);
    if (error) return setError(error.message ?? "Error");
    router.refresh();
  }

  return (
    <div className="flex items-center justify-end gap-2">
      {error && <span className="text-xs text-red-600">{error}</span>}
      <select
        className="input h-8 w-auto"
        value={role}
        disabled={busy || isSelf}
        onChange={(e) =>
          run(() => authClient.admin.setRole({ userId, role: e.target.value as "user" | "admin" }))
        }
      >
        <option value="user">user</option>
        <option value="admin">admin</option>
      </select>
      <button
        className="btn h-8 px-3"
        disabled={busy || isSelf}
        onClick={() => {
          if (confirm("Delete this user?")) run(() => authClient.admin.removeUser({ userId }));
        }}
      >
        Delete
      </button>
    </div>
  );
}
