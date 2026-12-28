import Link from "next/link";
import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

const VARIANTS = {
  underlined:
    "font-semibold text-foreground underline decoration-rule underline-offset-4 transition-colors hover:decoration-foreground",
  /** Underlined on hover only. */
  quiet: "font-medium text-foreground underline-offset-4 hover:underline",
};

/** For the rare link that must load the page again: a plain `<a>`. */
export const TEXT_LINK = VARIANTS.underlined;

export function TextLink({
  variant = "underlined",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: keyof typeof VARIANTS }) {
  return <Link className={cn(VARIANTS[variant], className)} {...props} />;
}

/** Opens in a new tab, so that the reader keeps their place in the text. */
export function ExternalLink(props: ComponentProps<typeof TextLink>) {
  return <TextLink target="_blank" rel="noreferrer" {...props} />;
}
