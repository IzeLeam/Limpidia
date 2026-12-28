import Link from "next/link";
import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

const BASE =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded border border-field-border bg-transparent font-semibold whitespace-nowrap transition-colors duration-150 hover:border-foreground disabled:cursor-not-allowed disabled:opacity-50";

const VARIANTS = {
  outline: "",
  primary:
    "border-primary bg-primary text-on-primary hover:border-primary-hover hover:bg-primary-hover",
  quiet: "border-transparent hover:border-transparent hover:bg-accent-wash",
  danger: "border-danger bg-danger text-background hover:border-danger hover:opacity-90",
};

const SIZES = {
  xs: "h-8 px-3 text-sm",
  sm: "h-10 px-3 text-base",
  md: "h-11 px-5 text-base",
  lg: "h-12 px-7 text-base",
};

type Look = { variant?: keyof typeof VARIANTS; size?: keyof typeof SIZES };

/** For the rare link that is neither a `Button` nor a page (a download). */
export const buttonClass = ({ variant = "outline", size = "md" }: Look = {}, className?: string) =>
  cn(BASE, SIZES[size], VARIANTS[variant], className);

export function Button({ variant, size, className, ...props }: ComponentProps<"button"> & Look) {
  return <button className={buttonClass({ variant, size }, className)} {...props} />;
}

/** A link that looks like a button. */
export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & Look) {
  return <Link className={buttonClass({ variant, size }, className)} {...props} />;
}
