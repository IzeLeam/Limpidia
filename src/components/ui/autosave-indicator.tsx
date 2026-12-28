import { cn } from "@/lib/cn";
import type { AutosaveStatus } from "@/lib/use-autosave";

const DOTS: Record<AutosaveStatus, string> = {
  saved: "bg-sage",
  saving: "animate-pulse bg-copper",
  error: "bg-danger",
};

export function AutosaveIndicator({ status, error }: { status: AutosaveStatus; error: string }) {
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
      {messages[status]}
    </span>
  );
}
