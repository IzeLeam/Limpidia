import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

/** An action written as a line of text, underlined on hover. */
export function TextButton({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn("cursor-pointer font-medium underline-offset-4 hover:underline", className)}
      {...props}
    />
  );
}
