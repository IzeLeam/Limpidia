import Link from "next/link";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

/** The brand's wordmark, in the current text colour. Give it a height. */
export function Wordmark({ className, label }: { className?: string; label?: string }) {
  return (
    <span
      className={cn(
        "inline-block aspect-3909/1141 bg-current [mask:url(/wordmark.svg)_no-repeat_center/contain]",
        className,
      )}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    />
  );
}

/** The brand's monogram, in the current text colour. Give it a height. */
export function Monogram({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-block aspect-1699/1535 bg-current [mask:url(/monogram.svg)_no-repeat_center/contain]",
        className,
      )}
      aria-hidden
    />
  );
}

/** The wordmark as a link to the home page. */
export function Logo({ className = "h-[30px]" }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={`${siteConfig.name}, accueil`}
      className="inline-flex shrink-0 rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage"
    >
      <Wordmark className={className} />
    </Link>
  );
}
