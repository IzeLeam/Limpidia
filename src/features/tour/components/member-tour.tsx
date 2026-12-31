import { hasPlusAccess } from "@/features/billing/purchases";

import { GuidedTour } from "./guided-tour";

/** On the member's pages, once their data is unlocked. */
export async function MemberTour({ userId }: { userId: string }) {
  return <GuidedTour userId={userId} hasPlus={await hasPlusAccess(userId)} />;
}
