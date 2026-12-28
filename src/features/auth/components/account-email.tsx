import { TextButton } from "@/components/ui/text-button";

/**
 * The address typed at the first step, above the password. The hidden username field lets password managers save and
 * fill the right account.
 */
export function AccountEmail({ email, onChange }: { email: string; onChange: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[3px] border border-line bg-surface px-3 py-2.5 text-[15px]">
      <span className="truncate">{email}</span>
      <TextButton className="shrink-0 text-muted" onClick={onChange}>
        Modifier
      </TextButton>
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
    </div>
  );
}
