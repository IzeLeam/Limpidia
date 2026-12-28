import { PageHeader } from "@/components/layout/page-header";
import { TEXT_LINK } from "@/components/ui/text-link";

/** Back from Stripe, payment not confirmed yet. A plain link, not next/link: it must load the page again. */
export function PendingPayment() {
  return (
    <>
      <PageHeader title="Paiement en attente" />
      <p className="max-w-prose text-lg">
        Ce paiement n’est pas confirmé. S’il vient d’être fait, Plus s’ouvrira tout seul :{" "}
        <a href="/tarifs?pending=1" className={TEXT_LINK}>
          vérifier à nouveau
        </a>
        .
      </p>
    </>
  );
}
