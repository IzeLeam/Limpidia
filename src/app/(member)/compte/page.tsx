import { headers } from "next/headers";

import { PageHeader } from "@/components/layout/page-header";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { AccountSection } from "@/features/account/components/account-section";
import { ChangePasswordForm } from "@/features/account/components/change-password-form";
import { DeleteAccount } from "@/features/account/components/delete-account";
import { auth } from "@/features/auth/auth";
import { roleName } from "@/features/auth/permissions";
import { requireSession } from "@/features/auth/session";
import { billingEnabled } from "@/features/billing/config";
import { hasPlusAccess } from "@/features/billing/purchases";
import { CURRENT_SEASON } from "@/features/billing/season";
import { findWithdrawablePurchase } from "@/features/billing/withdrawal";

export const metadata = { title: "Mon compte" };

export default async function AccountPage() {
  const { user } = await requireSession();
  const accounts = await auth.api.listUserAccounts({ headers: await headers() });
  const hasPassword = accounts.some((account) => account.providerId === "credential");

  return (
    <>
      <PageHeader title="Mon compte" />
      <div className="grid items-start gap-x-16 gap-y-12 lg:grid-cols-2">
        <IdentitySection name={user.name} email={user.email} role={roleName(user.role)} />
        <div className="grid gap-12">
          {billingEnabled && <PlanSection userId={user.id} />}
          {hasPassword && (
            <AccountSection id="password-title" title="Mot de passe">
              <div className="pt-3">
                <ChangePasswordForm />
              </div>
            </AccountSection>
          )}
          <AccountSection id="deletion-title" title="Supprimer le compte">
            <p className="mb-5 flex items-start gap-3 text-base text-muted">
              <Icon name="security" className="size-6 shrink-0 text-copper" />
              Vos données sont chiffrées dans votre navigateur, et nous n’enregistrons que cette
              version. Sans votre mot de passe ou votre kit de secours, elle est illisible.
            </p>
            <DeleteAccount hasPassword={hasPassword} />
          </AccountSection>
        </div>
      </div>
    </>
  );
}

function IdentitySection({ name, email, role }: { name: string; email: string; role: string }) {
  const rows = [
    { label: "Nom", value: name },
    { label: "Adresse e-mail", value: email },
    { label: "Rôle", value: role },
  ];
  return (
    <AccountSection id="identity-title" title="Identité">
      <dl className="divide-y divide-line">
        {rows.map(({ label, value }) => (
          <div key={label} className="flex items-center justify-between gap-4 py-4 text-base">
            <dt className="text-muted">{label}</dt>
            <dd className="truncate font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </AccountSection>
  );
}

async function PlanSection({ userId }: { userId: string }) {
  const [hasPlus, withdrawable] = await Promise.all([
    hasPlusAccess(userId),
    findWithdrawablePurchase(userId),
  ]);
  return (
    <AccountSection id="plan-title" title={`Formule ${hasPlus ? "Plus" : "gratuite"}`}>
      <p className="text-base text-muted">
        {hasPlus
          ? `Ouverte pour la saison ${CURRENT_SEASON}. Rien n’est reconduit.`
          : "Votre dossier et son calcul. Plus ajoute les comparaisons, la déclaration case par case et l’extension."}
      </p>
      {withdrawable && (
        <ButtonLink href="/retractation" className="mt-5">
          Renoncer au contrat ici
        </ButtonLink>
      )}
      {!hasPlus && (
        <ButtonLink href="/tarifs" variant="primary" className="mt-5">
          Passer à Plus
        </ButtonLink>
      )}
    </AccountSection>
  );
}
