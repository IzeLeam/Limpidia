import Link from "next/link";
import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

const BASE =
  "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[3px] border border-field-border bg-transparent px-5 text-[15px] font-semibold tracking-[0.01em] whitespace-nowrap transition-[background-color,border-color,color] duration-150 hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage disabled:cursor-not-allowed disabled:opacity-50";

const VARIANTS = {
  outline: "",
  primary:
    "border-primary bg-primary text-on-primary hover:border-primary-hover hover:bg-primary-hover",
  quiet: "border-transparent hover:border-transparent hover:bg-accent-wash",
  danger: "border-danger bg-danger text-background hover:border-danger hover:opacity-90",
};

type Variant = keyof typeof VARIANTS;

/** For the rare link that is neither a `Button` nor a page (a download). */
export const buttonClass = (variant: Variant = "outline", className?: string) =>
  cn(BASE, VARIANTS[variant], className);

export function Button({
  variant,
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return <button className={buttonClass(variant, className)} {...props} />;
}

/** A link that looks like a button. */
export function ButtonLink({
  variant,
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}
