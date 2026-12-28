import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

/** The checkbox of the browser, in the colour of the site. Its label goes around it. */
export function Checkbox({ className, ...props }: Omit<ComponentProps<"input">, "type">) {
  return (
    <input
      type="checkbox"
      className={cn("size-4 flex-none cursor-pointer accent-primary", className)}
      {...props}
    />
  );
}
