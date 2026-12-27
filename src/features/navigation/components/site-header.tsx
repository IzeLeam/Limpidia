import Link from "next/link";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Logo } from "@/components/ui/logo";
import { isSignUpOpen } from "@/features/auth/sign-up-access";
import { getOffer, billingEnabled } from "@/features/billing/billing";
import { LaunchOfferBanner } from "@/features/billing/components/launch-offer-banner";
import { feedbackEnabled } from "@/features/feedback/emails";
import { GetStartedLink } from "@/features/navigation/components/get-started-link";

import { AccountMenu } from "./account-menu";
import { MemberNav } from "./member-nav";

// En-tête courant : offre de lancement, puis logotype, sections, filet cuivre de la charte, puis la formule et le menu du compte
export async function SiteHeader({
  user,
}: {
  user?: { id: string; name: string; email: string; role?: string | null } | null;
}) {
  const offer = await getOffer(user?.id),
    isOpen = isSignUpOpen();
  const plan = !user || !billingEnabled ? null : offer.hasAccess ? "Plus" : "Gratuit";
  return (
    <>
      {billingEnabled && <LaunchOfferBanner offer={offer} />}
      <header className="page-container flex flex-wrap items-center gap-x-2 gap-y-3 pt-5 pb-4 sm:gap-x-6 sm:pt-6 lg:gap-x-8">
        <Logo className="h-[26px] sm:h-[30px]" />
        {user && <MemberNav />}
        <span className="hidden h-px min-w-4 flex-1 bg-rule sm:block" aria-hidden />
        <div className="ml-auto flex items-center gap-1 sm:ml-0 sm:gap-2">
          {user ? (
            <>
              {plan === "Gratuit" && (
                <Link href="/tarifs" className="btn hidden h-10 px-4 md:inline-flex">
                  Passer à Plus
                </Link>
              )}
              <AccountMenu
                name={user.name}
                email={user.email}
                admin={user.role === "admin"}
                plan={plan}
                feedback={feedbackEnabled}
              />
            </>
          ) : (
            <>
              {billingEnabled && (
                <Link
                  href="/tarifs"
                  className="btn btn-quiet hidden h-10 px-3 font-medium sm:inline-flex"
                >
                  Tarifs
                </Link>
              )}
              <span className="hidden sm:contents">
                <ThemeToggle />
              </span>
              {isOpen && (
                <Link
                  href="/login"
                  className="btn btn-quiet h-10 px-1.5 font-medium max-sm:text-sm sm:px-3"
                >
                  <span className="sm:hidden">Connexion</span>
                  <span className="hidden sm:inline">Se connecter</span>
                </Link>
              )}
              <GetStartedLink
                isOpen={isOpen}
                className="btn-primary h-10 px-2.5 max-sm:text-sm sm:px-4"
              >
                <span>
                  Commencer<span className="hidden sm:inline"> gratuitement</span>
                </span>
              </GetStartedLink>
            </>
          )}
        </div>
      </header>
    </>
  );
}
