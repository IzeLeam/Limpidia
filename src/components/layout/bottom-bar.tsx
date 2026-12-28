import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

const BAR =
  "sticky bottom-0 z-5 -mx-(--page-gutter) flex items-baseline gap-3 bg-primary px-(--page-gutter) pt-3 pb-[calc(--spacing(3)+env(safe-area-inset-bottom))] text-on-primary [--focus:currentColor] lg:hidden";

type Props = { label: string; figure: ReactNode; className?: string };

/**
 * Small screens: the result is under the form, so its main figure sticks to the bottom while typing. Not read by
 * screen readers, which hear the result itself.
 */
export function BottomBar({ label, figure, className }: Props) {
  return (
    <div className={cn(BAR, "justify-between", className)} aria-hidden>
      <Figures label={label} figure={figure} />
    </div>
  );
}

/** The same bar, leading to the result. */
export function BottomBarLink({
  href,
  linkText,
  className,
  ...figures
}: Props & { href: string; linkText: string }) {
  return (
    <a href={href} className={cn(BAR, "focus-visible:-outline-offset-4", className)}>
      <Figures {...figures} />
      <span className="ml-auto font-semibold underline underline-offset-4">{linkText}</span>
    </a>
  );
}

const Figures = ({ label, figure }: Pick<Props, "label" | "figure">) => (
  <>
    <span>{label}</span>
    <strong className="numeral text-2xl leading-none font-medium">{figure}</strong>
  </>
);
