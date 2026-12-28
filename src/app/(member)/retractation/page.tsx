import { redirect } from "next/navigation";

import { PageHeader } from "@/components/layout/page-header";
import { TextLink } from "@/components/ui/text-link";
import { WITHDRAWAL_DAYS } from "@/config/limits";
import { requireSession } from "@/features/auth/session";
import { WithdrawalForm } from "@/features/billing/components/withdrawal-form";
import { billingEnabled } from "@/features/billing/config";
import { getPurchase } from "@/features/billing/purchases";
import { findWithdrawablePurchase } from "@/features/billing/withdrawal";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Renoncer à mon achat" };

export default async function WithdrawalPage() {
  const { user } = await requireSession();
  if (!billingEnabled) redirect("/compte");
  const [withdrawable, current] = await Promise.all([
    findWithdrawablePurchase(user.id),
    getPurchase(user.id),
  ]);
  const contract = withdrawable
    ? {
        name: user.name,
        email: user.email,
        orderReference: `Formule Plus, saison ${withdrawable.season}`,
        purchasedOn: formatDate(withdrawable.createdAt),
      }
    : null;
  return (
    <>
      <PageHeader title="Renoncer à mon achat" />
      <WithdrawalForm contract={contract}>
        <p className="max-w-prose text-lg">
          {current?.withdrawnAt ? (
            "Votre rétractation est enregistrée. Le remboursement arrive sous 14 jours au plus."
          ) : (
            <>
              Aucun achat à annuler. Un achat peut l’être pendant {WITHDRAWAL_DAYS} jours.{" "}
              <TextLink href="/compte">Revenir à mon compte</TextLink>
            </>
          )}
        </p>
      </WithdrawalForm>
    </>
  );
}
