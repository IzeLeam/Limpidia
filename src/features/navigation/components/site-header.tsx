import { Logo } from "@/components/ui/logo";
import { LaunchOfferBanner } from "@/features/billing/components/launch-offer-banner";
import { billingEnabled } from "@/features/billing/config";
import { getOffer } from "@/features/billing/offer";
import { feedbackEnabled } from "@/features/feedback/emails";

import { MemberActions } from "./member-actions";
import { MemberNav } from "./member-nav";
import { VisitorActions } from "./visitor-actions";

type User = { id: string; name: string; email: string; role?: string | null };

function planOf(hasAccess: boolean) {
  if (!billingEnabled) return null;
  return hasAccess ? "plus" : "free";
}

/** Launch offer, then the logo, the sections, the brand's copper rule, and what the visitor or the member can do. */
export async function SiteHeader({ user }: { user?: User | null }) {
  const offer = await getOffer(user?.id);
  return (
    <>
      <LaunchOfferBanner offer={offer} />
      <header className="page-container flex flex-wrap items-center gap-x-2 gap-y-3 pt-5 pb-4 sm:gap-x-6 sm:pt-6 lg:gap-x-8">
        <Logo className="h-7 sm:h-8" />
        {user && <MemberNav />}
        <span className="hidden h-px min-w-4 flex-1 bg-rule sm:block" aria-hidden />
        <div className="ml-auto flex items-center gap-1 sm:ml-0 sm:gap-2">
          {user ? (
            <MemberActions
              account={{
                id: user.id,
                name: user.name,
                email: user.email,
                isAdmin: user.role === "admin",
                plan: planOf(offer.hasAccess),
                canSendFeedback: feedbackEnabled,
              }}
            />
          ) : (
            <VisitorActions />
          )}
        </div>
      </header>
    </>
  );
}
