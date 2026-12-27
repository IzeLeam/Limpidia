"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { authClient } from "@/features/auth/auth-client";
import { authErrorMessage } from "@/features/auth/auth-errors";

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

  async function run(
    action: () => Promise<{ error: { code?: string; message?: string; status?: number } | null }>,
  ) {
    setBusy(true);
    setError("");
    const { error } = await action();
    setBusy(false);
    if (error) return setError(authErrorMessage(error));
    router.refresh();
  }

  return (
    <div className="flex items-center justify-end gap-2">
      {error && <span className="text-xs text-danger">{error}</span>}
      <select
        className="input h-8 w-auto"
        value={role}
        disabled={busy || isSelf}
        onChange={(e) =>
          run(() => authClient.admin.setRole({ userId, role: e.target.value as "user" | "admin" }))
        }
      >
        <option value="user">membre</option>
        <option value="admin">administrateur</option>
      </select>
      <button
        className="btn h-8 px-3"
        disabled={busy || isSelf}
        onClick={() => {
          if (confirm("Supprimer ce compte, son dossier et ses comparaisons ?"))
            run(() => authClient.admin.removeUser({ userId }));
        }}
      >
        Supprimer
      </button>
    </div>
  );
}
