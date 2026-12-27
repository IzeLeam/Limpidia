import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/** A label above its control. `htmlFor` is the id of the control. */
export function FormField({
  label,
  htmlFor,
  children,
}: {
  label: ReactNode;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}

/** Announced to screen readers as soon as it appears. Renders nothing without a message. */
export function FormError({
  children,
  id,
  className,
}: {
  children?: ReactNode;
  id?: string;
  className?: string;
}) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className={cn("text-sm text-danger", className)}>
      {children}
    </p>
  );
}
