import type { ReactNode } from "react";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Logo } from "@/components/ui/logo";
import { Watermark } from "@/components/ui/watermark";

/** Sign-in and password pages: the brand's ink panel on the left (large screens), the form on the right. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden flex-col justify-between overflow-clip bg-ink p-[clamp(2.5rem,4vw,4rem)] text-ivory lg:flex">
        <Logo className="h-9" />
        <Watermark className="absolute top-1/2 left-0 h-72 w-[180%] max-w-none -translate-y-1/2 opacity-30" />
        <p className="relative max-w-[11ch] heading text-[clamp(3rem,4.6vw,4.75rem)] italic">
          Chaque euro s’explique.
        </p>
      </aside>
      <div className="flex flex-col px-6">
        <div className="flex h-20 items-center justify-between lg:justify-end">
          <span className="lg:hidden">
            <Logo />
          </span>
          <ThemeToggle />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 items-center pb-20">
          <div className="w-full space-y-6">{children}</div>
        </div>
      </div>
    </main>
  );
}
