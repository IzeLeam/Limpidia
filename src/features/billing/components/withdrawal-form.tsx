"use client";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { Button, ButtonLink } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-field";
import { callApi, messageOf } from "@/lib/api-client";

import { WithdrawalReceipt, type Withdrawal } from "./withdrawal-receipt";

const FALLBACK = "La demande n'est pas partie. Réessayez dans un instant.";

type Contract = { name: string; email: string; orderReference: string; purchasedOn: string };

/**
 * The withdrawal step by step: contract, confirmation, receipt. `children` shows when there is no contract to
 * withdraw from. The page always renders this component, so the receipt survives the refresh that follows.
 */
export function WithdrawalForm({
  contract,
  children,
}: {
  contract: Contract | null;
  children: ReactNode;
}) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const [withdrawal, setWithdrawal] = useState<Withdrawal | null>(null);

  async function confirm() {
    setIsPending(true);
    setError("");
    try {
      setWithdrawal(
        await callApi<Withdrawal>("/api/withdrawal", { method: "POST", fallback: FALLBACK }),
      );
      router.refresh(); // the header, in the layout, offers Plus again
    } catch (caught) {
      setIsPending(false);
      setError(messageOf(caught, FALLBACK));
    }
  }

  if (withdrawal) return <WithdrawalReceipt withdrawal={withdrawal} />;
  if (!contract) return children;
  return (
    <div className="max-w-2xl">
      <ContractDetails contract={contract} />
      <p className="mt-6 text-[17px]">
        Vous serez remboursé en totalité et Plus se refermera. Votre dossier et vos comparaisons
        restent dans votre compte.
      </p>
      <FormError className="mt-3">{error}</FormError>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button type="button" variant="primary" disabled={isPending} onClick={confirm}>
          Confirmer la rétractation
        </Button>
        <ButtonLink href="/compte">Garder Plus</ButtonLink>
      </div>
    </div>
  );
}

function ContractDetails({ contract }: { contract: Contract }) {
  const rows = [
    ["Contrat", contract.orderReference],
    ["Acheté le", contract.purchasedOn],
    ["Nom", contract.name],
    ["Confirmation envoyée à", contract.email],
  ];
  return (
    <dl className="divide-y divide-line border-y border-rule">
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="flex flex-wrap items-center justify-between gap-x-4 py-4 text-[15px]"
        >
          <dt className="text-muted">{label}</dt>
          <dd className="font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
