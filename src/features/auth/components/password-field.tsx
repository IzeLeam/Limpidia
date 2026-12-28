"use client";
import { useEffect, useState } from "react";

import { Input } from "@/components/ui/input";
import type { PasswordCheck, checkPassword } from "@/features/auth/password";
import { cn } from "@/lib/cn";

const METER_BARS = [0, 1, 2, 3];

/**
 * New-password input with a strength meter. The same policy runs on the server (features/auth/password-hook.ts):
 * this is guidance, not the gate. `userInputs`: what the password must not contain (email, names).
 */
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
  const [visible, setVisible] = useState(false);
  const [checker, setChecker] = useState<typeof checkPassword | null>(null);

  // the dictionaries are large: load them only once this field is on screen
  useEffect(() => {
    import("@/features/auth/password").then((module) => setChecker(() => module.checkPassword));
  }, []);

  const check = value && checker ? checker(value, userInputs) : null;
  const hintId = `${id}-hint`;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {/* toggle sits after the input so Tab reaches the field first */}
      <div className="relative">
        <Input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          required
          maxLength={128}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          aria-describedby={hintId}
          aria-invalid={check ? !check.ok : undefined}
          className="pr-11"
        />
        <button
          type="button"
          className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-r-[3px] text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sage"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          aria-pressed={visible}
        >
          <EyeIcon crossed={visible} />
        </button>
      </div>
      <div className="flex gap-1" aria-hidden>
        {METER_BARS.map((bar) => (
          <span key={bar} className={cn("h-1 flex-1 transition-colors", meterColor(check, bar))} />
        ))}
      </div>
      {/* only speaks up when something is wrong: the meter says the rest */}
      <p id={hintId} className="text-xs text-danger" aria-live="polite">
        {check && !check.ok ? check.message : ""}
      </p>
    </div>
  );
}

/** One bar at least is filled as soon as something is typed. */
function meterColor(check: PasswordCheck | null, bar: number) {
  if (!check || bar >= Math.max(check.score, 1)) return "bg-line";
  return check.ok ? "bg-favorable" : "bg-danger";
}

function EyeIcon({ crossed }: { crossed: boolean }) {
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
      {crossed && <path d="m2 2 20 20" />}
    </svg>
  );
}
