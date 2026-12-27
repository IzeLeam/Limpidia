import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

const FIELD =
  "h-11 w-full rounded-[3px] border border-field-border bg-field px-3 text-[15px] transition-colors duration-150 outline-none placeholder:text-muted focus:border-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sage aria-invalid:border-danger";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(FIELD, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(FIELD, "block h-auto resize-y py-3 leading-normal", className)}
      {...props}
    />
  );
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return (
    <select
      className={cn(
        FIELD,
        "appearance-none bg-[url(/chevron-down.svg)] bg-size-[11px] bg-position-[right_10px_center] bg-no-repeat pr-8",
        className,
      )}
      {...props}
    />
  );
}
