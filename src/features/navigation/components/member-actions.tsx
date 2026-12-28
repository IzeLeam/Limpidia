import { ButtonLink } from "@/components/ui/button";

import { AccountMenu } from "./account-menu";
import type { Account } from "./account-menu-panel";

/** Right side of the header for a signed-in member. On a phone the offer is inside the menu. */
export function MemberActions({ account }: { account: Account }) {
  return (
    <>
      {account.plan === "free" && (
        <ButtonLink href="/tarifs" size="sm" className="hidden md:inline-flex">
          Passer à Plus
        </ButtonLink>
      )}
      <AccountMenu account={account} />
    </>
  );
}
