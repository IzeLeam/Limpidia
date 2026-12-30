import { ThemeToggle } from "@/components/layout/theme-toggle";
import { ButtonLink } from "@/components/ui/button";
import { GetStartedLink } from "@/features/auth/components/get-started-link";
import { isSignUpOpen } from "@/features/auth/sign-up-access";
import { billingEnabled } from "@/features/billing/config";

/** Right side of the header for a visitor. */
export function VisitorActions() {
  const isOpen = isSignUpOpen();
  return (
    <>
      <ButtonLink
        href="/simulateur-impot"
        variant="quiet"
        size="sm"
        className="hidden font-medium sm:inline-flex"
      >
        Simulateur
      </ButtonLink>
      {billingEnabled && (
        <ButtonLink
          href="/tarifs"
          variant="quiet"
          size="sm"
          className="hidden font-medium sm:inline-flex"
        >
          Tarifs
        </ButtonLink>
      )}
      <span className="hidden sm:contents">
        <ThemeToggle />
      </span>
      {isOpen && (
        <ButtonLink
          href="/login"
          variant="quiet"
          size="sm"
          className="font-medium max-sm:px-1.5 max-sm:text-sm"
        >
          <span className="sm:hidden">Connexion</span>
          <span className="hidden sm:inline">Se connecter</span>
        </ButtonLink>
      )}
      <GetStartedLink isOpen={isOpen} variant="primary" size="sm" className="max-sm:text-sm">
        <span>
          Commencer<span className="hidden sm:inline"> gratuitement</span>
        </span>
      </GetStartedLink>
    </>
  );
}
