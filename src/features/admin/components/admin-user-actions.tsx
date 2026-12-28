"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { authClient } from "@/features/auth/auth-client";
import { type AuthError, authErrorMessage } from "@/features/auth/auth-errors";
import { ROLE_NAMES, type Role } from "@/features/auth/permissions";

type Result = Promise<{ error: AuthError | null }>;

/** One button each. A new one also needs its permission in features/auth/permissions.ts. */
const ACTIONS: { label: string; confirmation: string; run: (userId: string) => Result }[] = [
  {
    label: "Supprimer",
    confirmation: "Supprimer ce compte, son dossier et ses comparaisons ?",
    run: (userId) => authClient.admin.removeUser({ userId }),
  },
];

/** What an admin can do with one account: its role, then `ACTIONS`. Disabled for the admin's own account. */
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
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const disabled = pending || isSelf;

  async function send(request: () => Result) {
    setPending(true);
    setError("");
    const { error } = await request();
    setPending(false);
    if (error) return setError(authErrorMessage(error));
    router.refresh();
  }

  const setRole = (newRole: Role) =>
    send(() => authClient.admin.setRole({ userId, role: newRole }));

  return (
    <div className="flex items-center justify-end gap-2">
      {error && <span className="text-xs text-danger">{error}</span>}
      <Select
        className="h-8 w-auto"
        aria-label="Rôle"
        value={role}
        disabled={disabled}
        onChange={(event) => setRole(event.target.value as Role)}
      >
        {Object.entries(ROLE_NAMES).map(([value, name]) => (
          <option key={value} value={value}>
            {name.toLowerCase()}
          </option>
        ))}
      </Select>
      {ACTIONS.map(({ label, confirmation, run }) => (
        <Button
          key={label}
          className="h-8 px-3"
          disabled={disabled}
          onClick={() => {
            if (confirm(confirmation)) send(() => run(userId));
          }}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
