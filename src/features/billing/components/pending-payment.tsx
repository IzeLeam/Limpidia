import { PageHeader } from "@/components/layout/page-header";

/** Back from Stripe, payment not confirmed yet. A plain link, not next/link: it must load the page again. */
export function PendingPayment() {
  return (
    <>
      <PageHeader title="Paiement en attente" />
      <p className="max-w-[60ch] text-[17px]">
        Ce paiement n’est pas confirmé. S’il vient d’être fait, Plus s’ouvrira tout seul :{" "}
        <a
          href="/tarifs?pending=1"
          className="font-semibold text-foreground underline decoration-rule underline-offset-4 transition-colors hover:decoration-foreground"
        >
          vérifier à nouveau
        </a>
        .
      </p>
    </>
  );
}
