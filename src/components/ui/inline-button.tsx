import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

/** A small action inside a line of text. */
export function InlineButton({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "cursor-pointer text-[13px] font-semibold text-foreground underline decoration-rule underline-offset-[3px] hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sage",
        className,
      )}
      {...props}
    />
  );
}
