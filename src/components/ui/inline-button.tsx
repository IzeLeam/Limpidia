import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

/** A small action inside a line of text. */
export function InlineButton({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "cursor-pointer text-sm font-semibold text-foreground underline decoration-rule underline-offset-4 hover:decoration-foreground",
        className,
      )}
      {...props}
    />
  );
}
