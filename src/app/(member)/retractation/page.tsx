import Link from "next/link";
import { redirect } from "next/navigation";
import { requireSession } from "@/features/auth/session";
import { WITHDRAWAL_DAYS } from "@/config/limits";
import { getPurchase, billingEnabled, canWithdraw } from "@/features/billing/billing";
import { SiteHeader } from "@/features/navigation/components/site-header";
import { PageHeader } from "@/components/layout/page-header";
import { WithdrawalForm } from "@/features/billing/components/withdrawal-form";

export const metadata = { title: "Renoncer à mon achat" };

export default async function WithdrawalPage() {
  const { user } = await requireSession();
  if (!billingEnabled) redirect("/compte");
  const purchase = await getPurchase(user.id);
  return (
    <>
      <SiteHeader user={user} />
      <main className="page-container flex-1 pt-6 pb-24">
        <PageHeader title="Renoncer à mon achat" />
        {purchase?.withdrawnAt ? (
          <p className="max-w-[60ch] text-[17px]">Votre rétractation est enregistrée. Le remboursement arrive sous 14 jours au plus.</p>
        ) : purchase && canWithdraw(purchase) ? (
          <WithdrawalForm name={user.name} email={user.email} orderReference={`Formule Plus, saison ${purchase.season}`}
            purchasedOn={purchase.createdAt.toLocaleDateString("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" })} />
        ) : (
          <p className="max-w-[60ch] text-[17px]">
            Aucun achat à annuler. Un achat peut l’être pendant {WITHDRAWAL_DAYS} jours. <Link href="/compte" className="text-link">Revenir à mon compte</Link>
          </p>
        )}
      </main>
    </>
  );
}
