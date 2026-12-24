import Link from "next/link";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { MenuCompte } from "@/components/menu-compte";
import { NavMembre } from "@/components/nav-membre";
import { avisActifs } from "@/lib/mail";
import { aAcces, paiementActif } from "@/lib/paiement";

// En-tête courant : logotype, sections, filet cuivre de la charte, puis la formule et le menu du compte
export async function SiteHeader({ user }: { user?: { id: string; name: string; email: string; role?: string | null } | null }) {
  const formule = !user || !paiementActif ? null : (await aAcces(user.id)) ? "Plus" : "Gratuit";
  return (
    <header className="cadre flex flex-wrap items-center gap-x-3 gap-y-3 pt-5 pb-4 sm:gap-x-6 sm:pt-6 lg:gap-x-8">
      <Logo />
      {user && <NavMembre />}
      <span className="hidden h-px min-w-4 flex-1 bg-rule sm:block" aria-hidden />
      <div className="ml-auto flex items-center gap-1 sm:ml-0 sm:gap-2">
        {user ? (
          <>
            {formule === "Gratuit" && <Link href="/tarifs" className="btn hidden h-10 px-4 md:inline-flex">Passer à Plus</Link>}
            <MenuCompte nom={user.name} email={user.email} admin={user.role === "admin"} formule={formule} avis={avisActifs} />
          </>
        ) : (
          <>
            {paiementActif && <Link href="/tarifs" className="btn btn-quiet h-10 px-3 font-medium">Tarifs</Link>}
            <span className="hidden sm:contents"><ThemeToggle /></span>
            <Link href="/login" className="btn btn-primary h-10 px-4">Se connecter</Link>
          </>
        )}
      </div>
    </header>
  );
}
