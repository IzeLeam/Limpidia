import { cn } from "@/lib/cn";

const SIGNS = { minus: "M3 6h6", plus: "M3 6h6M6 3v6" };

/**
 * A minus or a plus in a circle. `after:` gives a larger touch area than what is drawn. At a limit it fades but keeps
 * the keyboard focus.
 */
export function RoundButton({
  sign,
  label,
  isAtLimit = false,
  className,
  onClick,
}: {
  sign: keyof typeof SIGNS;
  label: string;
  isAtLimit?: boolean;
  /** Its size. */
  className: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={cn(
        "relative inline-grid cursor-pointer place-items-center rounded-full border border-field-border align-middle text-accent transition after:absolute after:-inset-2 not-aria-disabled:hover:border-foreground not-aria-disabled:hover:bg-accent-wash aria-disabled:cursor-default aria-disabled:opacity-35",
        className,
      )}
      aria-label={label}
      aria-disabled={isAtLimit}
      onClick={onClick}
    >
      <svg
        viewBox="0 0 12 12"
        className="size-3/5 fill-none stroke-current"
        strokeWidth={1.6}
        strokeLinecap="round"
        aria-hidden
      >
        <path d={SIGNS[sign]} />
      </svg>
    </button>
  );
}
