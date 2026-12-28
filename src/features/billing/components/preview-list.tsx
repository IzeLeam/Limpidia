import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/** What a member without Plus would see, next to the offer: a few real PreviewRows, then BlurredRows. */
export function PreviewList({ children }: { children: ReactNode }) {
  return <ul className="border-t border-rule">{children}</ul>;
}

/** `children` is the value, on the right: a PreviewAmount, or PlusOnly when it is reserved. */
export function PreviewRow({
  label,
  isBlurred,
  children,
}: {
  label: ReactNode;
  /** Decorative: hidden from screen readers. */
  isBlurred?: boolean;
  children: ReactNode;
}) {
  return (
    <li
      aria-hidden={isBlurred}
      className={cn(
        "flex min-h-[52px] items-center gap-4 border-b border-line py-2.5 text-[16px]",
        // On small screens the offer comes below: fewer rows before it
        isBlurred && "max-[921px]:nth-last-[-n+3]:hidden",
      )}
    >
      <span className={cn(isBlurred && "opacity-60 blur-[5px] select-none")}>{label}</span>
      {children}
    </li>
  );
}

export function PreviewAmount({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={cn("ml-auto numeral text-[20px] font-medium whitespace-nowrap", className)}>
      {children}
    </span>
  );
}
