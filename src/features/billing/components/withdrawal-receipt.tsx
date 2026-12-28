import { TextLink } from "@/components/ui/text-link";
import { formatDate, formatTime } from "@/lib/format";

/** The API's answer: `withdrawnAt` is an ISO date. */
export type Withdrawal = { withdrawnAt: string; refunded: boolean };

export function WithdrawalReceipt({ withdrawal }: { withdrawal: Withdrawal }) {
  const withdrawnAt = new Date(withdrawal.withdrawnAt);
  return (
    <div role="status" className="max-w-prose text-lg">
      <p>
        Votre rétractation est enregistrée, le {formatDate(withdrawnAt)} à {formatTime(withdrawnAt)}
        .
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
