import Link from "next/link";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { NavMembre } from "@/components/nav-membre";
import { siteConfig } from "@/site.config";

// Logotype de la charte (public/marque.svg), dans la couleur du texte
export function Logo({ className = "h-[30px]" }: { className?: string }) {
  return (
    <Link href="/" aria-label={`${siteConfig.name}, accueil`} className="inline-flex shrink-0 rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage">
      <span className={`marque ${className}`} aria-hidden />
    </Link>
  );
}

// En-tête courant, comme celui de la charte : logotype, filet cuivre, actions
export function SiteHeader({
  user,
}: {
  user?: { role?: string | null } | null;
}) {
  return (
    <header className="cadre flex flex-wrap items-center gap-x-6 gap-y-3 pt-5 pb-4 sm:pt-6">
      <Logo />
      <span className="hidden h-px min-w-8 flex-1 bg-rule sm:block" aria-hidden />
      {user && <NavMembre admin={user.role === "admin"} />}
      <div className="ml-auto flex items-center gap-1 sm:ml-0">
        <ThemeToggle />
        {user ? <SignOutButton /> : <Link href="/login" className="btn btn-primary h-10 px-4">Se connecter</Link>}
      </div>
    </header>
  );
}
