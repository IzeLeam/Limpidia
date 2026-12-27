"use client";
import { useEffect, useState } from "react";

import type { PasswordCheck } from "@/features/auth/password";

type Checker = typeof import("@/features/auth/password").checkPassword;

// New-password input with a strength meter. The same policy runs on the server
// (lib/auth.ts hook), so this is guidance, not the gate.
export function NewPasswordField({
  id = "password",
  name = "password",
  label = "Mot de passe",
  userInputs = [],
}: {
  id?: string;
  name?: string;
  label?: string;
  userInputs?: string[];
}) {
  const [value, setValue] = useState("");
  const [show, setShow] = useState(false);
  const [checker, setChecker] = useState<Checker | null>(null);

  // the dictionaries are large: load them only once this field is on screen
  useEffect(() => {
    import("@/features/auth/password").then((m) => setChecker(() => m.checkPassword));
  }, []);

  const check: PasswordCheck | null = value && checker ? checker(value, userInputs) : null;
  const hintId = `${id}-hint`;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {/* toggle sits after the input so Tab reaches the field first */}
      <div className="relative">
        <input
          id={id}
          name={name}
          type={show ? "text" : "password"}
          autoComplete="new-password"
          required
          maxLength={128}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-describedby={hintId}
          aria-invalid={check ? !check.ok : undefined}
          className="input pr-11"
        />
        <button
          type="button"
          className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-r-[3px] text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sage"
          onClick={() => setShow(!show)}
          aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          aria-pressed={show}
        >
          <EyeIcon off={show} />
        </button>
      </div>
      <div className="flex gap-1" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`h-1 flex-1 transition-colors ${
              check && i < Math.max(check.score, 1)
                ? check.ok
                  ? "bg-favorable"
                  : "bg-danger"
                : "bg-line"
            }`}
          />
        ))}
      </div>
      {/* only speaks up when something is wrong: the meter says the rest */}
      <p id={hintId} className="text-xs text-danger" aria-live="polite">
        {check && !check.ok ? check.message : ""}
      </p>
    </div>
  );
}

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-[18px]"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="m2 2 20 20" />}
    </svg>
  );
}
