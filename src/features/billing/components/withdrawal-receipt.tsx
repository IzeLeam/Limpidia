import { TextLink } from "@/components/ui/text-link";

/** The API's answer: `withdrawnAt` is an ISO date. */
export type Withdrawal = { withdrawnAt: string; refunded: boolean };

const formatDateTime = (date: string) =>
  new Date(date).toLocaleString("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  });

export function WithdrawalReceipt({ withdrawal }: { withdrawal: Withdrawal }) {
  return (
    <div role="status" className="max-w-[60ch] text-[17px]">
      <p>
        Votre rétractation est enregistrée, le {formatDateTime(withdrawal.withdrawnAt)}.
        {withdrawal.refunded
          ? " Le remboursement est lancé, il arrive sur votre carte sous quelques jours."
          : " Le remboursement suivra sous 14 jours au plus."}
      </p>
      <p className="mt-3">
        Votre dossier reste gratuit. <TextLink href="/dossier">Revenir à mon dossier</TextLink>
      </p>
    </div>
  );
}
