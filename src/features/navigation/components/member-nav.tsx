"use client";
import Link from "next/link";

import { useSections } from "@/features/navigation/use-sections";

/** The sections as tabs. On a phone they are in the account menu. */
export function MemberNav() {
  return (
    <nav aria-label="Navigation" className="hidden gap-1 sm:flex">
      {useSections().map(({ href, label, isActive }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive ? "page" : undefined}
          className="rounded-[3px] px-2.5 py-2 text-[15px] whitespace-nowrap text-muted underline-offset-[7px] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sage aria-[current=page]:font-semibold aria-[current=page]:text-foreground aria-[current=page]:underline aria-[current=page]:decoration-accent aria-[current=page]:decoration-2"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
