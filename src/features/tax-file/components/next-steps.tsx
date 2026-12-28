import Link from "next/link";

import { Icon } from "@/components/ui/icon";

const STEPS = [
  { href: "/comparaisons", icon: "variants", label: "Comparer une idée" },
  { href: "/declaration", icon: "taxFile", label: "Reporter sur ma déclaration" },
] as const;

/** What a member can do once the tax file is filled in. */
export function NextSteps() {
  return (
    <nav className="mt-7 border-t border-rule" aria-label="Et ensuite">
      {STEPS.map(({ href, icon, label }) => (
        <Link
          key={href}
          href={href}
          className="flex min-h-[52px] items-center gap-3 border-b border-line px-1 font-semibold transition-colors duration-150 hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sage"
        >
          <Icon name={icon} className="size-5" />
          {label}
          <svg
            viewBox="0 0 12 12"
            className="ml-auto size-3 fill-none stroke-copper stroke-[1.6]"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M4.5 2.5 8 6l-3.5 3.5" />
          </svg>
        </Link>
      ))}
    </nav>
  );
}
