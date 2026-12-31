import { redirect } from "next/navigation";

import { requireSession } from "@/features/auth/session";
import { ThankYou } from "@/features/billing/components/thank-you";
import { hasPlusAccess } from "@/features/billing/purchases";
import { CURRENT_SEASON } from "@/features/billing/season";

export const metadata = { title: "Merci" };

export default async function ThankYouPage() {
  const { user } = await requireSession();
  if (!(await hasPlusAccess(user.id))) redirect("/tarifs");
  return <ThankYou season={CURRENT_SEASON} />;
}
