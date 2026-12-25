import Link from "next/link";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { MenuCompte } from "@/components/menu-compte";
import { NavMembre } from "@/components/nav-membre";
import { avisActifs } from "@/lib/mail";
import { inscriptionsOuvertes } from "@/lib/inscriptions";
import { lireOffre, paiementActif } from "@/lib/paiement";
import { Bandeau } from "@/components/bandeau";
import { Commencer } from "@/components/commencer";

// En-tête courant : offre de lancement, puis logotype, sections, filet cuivre de la charte, puis la formule et le menu du compte
export async function SiteHeader({ user }: { user?: { id: string; name: string; email: string; role?: string | null } | null }) {
  const offre = await lireOffre(user?.id), ouvert = inscriptionsOuvertes();
  const formule = !user || !paiementActif ? null : offre.acces ? "Plus" : "Gratuit";
  return (
    <>
    {paiementActif && <Bandeau offre={offre} />}
    <header className="cadre flex flex-wrap items-center gap-x-2 gap-y-3 pt-5 pb-4 sm:gap-x-6 sm:pt-6 lg:gap-x-8">
      <Logo className="h-[26px] sm:h-[30px]" />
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
            {paiementActif && <Link href="/tarifs" className="btn btn-quiet hidden h-10 px-3 font-medium sm:inline-flex">Tarifs</Link>}
            <span className="hidden sm:contents"><ThemeToggle /></span>
            {ouvert && <Link href="/login" className="btn btn-quiet h-10 px-1.5 font-medium max-sm:text-sm sm:px-3"><span className="sm:hidden">Connexion</span><span className="hidden sm:inline">Se connecter</span></Link>}
            <Commencer ouvert={ouvert} className="btn-primary h-10 px-2.5 max-sm:text-sm sm:px-4"><span>Commencer<span className="hidden sm:inline"> gratuitement</span></span></Commencer>
          </>
        )}
      </div>
    </header>
    </>
  );
}
