import Link from "next/link";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { siteConfig } from "@/site.config";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 text-sm font-semibold tracking-tight">
      <span className="size-4 rounded-[4px] bg-foreground" aria-hidden />
      {siteConfig.name}
    </Link>
  );
}

export function SiteHeader({
  user,
}: {
  user?: { role?: string | null } | null;
}) {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-6">
        <div className="flex items-center gap-8">
          <Logo />
          {user && (
            <nav className="flex items-center gap-6 text-sm text-muted">
              <Link href="/dashboard" className="transition-colors hover:text-foreground">Dashboard</Link>
              <Link href="/pro" className="transition-colors hover:text-foreground">Pro</Link>
              {user.role === "admin" && (
                <Link href="/admin" className="transition-colors hover:text-foreground">Admin</Link>
              )}
            </nav>
          )}
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          {user ? (
            <SignOutButton />
          ) : (
            <>
              <Link href="/login" className="btn border-transparent">Sign in</Link>
              <Link href="/login?mode=signup" className="btn btn-primary">Get started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
