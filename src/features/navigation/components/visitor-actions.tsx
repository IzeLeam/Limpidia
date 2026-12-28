import { ThemeToggle } from "@/components/layout/theme-toggle";
import { ButtonLink } from "@/components/ui/button";
import { isSignUpOpen } from "@/features/auth/sign-up-access";
import { billingEnabled } from "@/features/billing/config";

import { GetStartedLink } from "./get-started-link";

/** Right side of the header for a visitor. */
export function VisitorActions() {
  const isOpen = isSignUpOpen();
  return (
    <>
      {billingEnabled && (
        <ButtonLink
          href="/tarifs"
          variant="quiet"
          className="hidden h-10 px-3 font-medium sm:inline-flex"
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
          className="h-10 px-1.5 font-medium max-sm:text-sm sm:px-3"
        >
          <span className="sm:hidden">Connexion</span>
          <span className="hidden sm:inline">Se connecter</span>
        </ButtonLink>
      )}
      <GetStartedLink
        isOpen={isOpen}
        variant="primary"
        className="h-10 px-2.5 max-sm:text-sm sm:px-4"
      >
        <span>
          Commencer<span className="hidden sm:inline"> gratuitement</span>
        </span>
      </GetStartedLink>
    </>
  );
}
