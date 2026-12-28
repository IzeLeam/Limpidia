import { cn } from "@/lib/cn";

export type AutosaveStatus = "saved" | "saving" | "error";

const DOTS: Record<AutosaveStatus, string> = {
  saved: "bg-sage",
  saving: "animate-pulse bg-copper",
  error: "bg-danger",
};

/** `isCompact`: only the dot on a phone, where a word that changes length would move its neighbours. An error is written. */
export function AutosaveIndicator({
  status,
  error,
  isCompact = false,
}: {
  status: AutosaveStatus;
  error: string;
  isCompact?: boolean;
}) {
  const messages: Record<AutosaveStatus, string> = {
    saved: "Enregistré",
    saving: "Enregistrement…",
    error,
  };
  return (
    <span
      role="status"
      className={cn(
        "inline-flex items-center gap-2 text-sm",
        status === "error" ? "text-danger" : "text-muted",
      )}
    >
      <span className={cn("size-2 shrink-0 rounded-full", DOTS[status])} aria-hidden />
      <span className={cn(isCompact && status !== "error" && "max-sm:sr-only")}>
        {messages[status]}
      </span>
    </span>
  );
}
