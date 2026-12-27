import { headers } from "next/headers";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { Icon } from "@/components/ui/icon";
import { ChangePasswordForm, DeleteAccount } from "@/features/account/components/account-settings";
import { auth } from "@/features/auth/auth";
import { requireSession } from "@/features/auth/session";
import {
  CURRENT_SEASON,
  hasPlusAccess,
  getPurchase,
  billingEnabled,
  canWithdraw,
} from "@/features/billing/billing";

export const metadata = { title: "Mon compte" };

export default async function AccountPage() {
  const { user } = await requireSession();
  const accounts = await auth.api.listUserAccounts({ headers: await headers() });
  const hasPassword = accounts.some((a) => a.providerId === "credential");
  const rows = [
    { label: "Nom", value: user.name },
    { label: "Adresse e-mail", value: user.email },
    { label: "Rôle", value: user.role === "admin" ? "Administrateur" : "Membre" },
  ];
  const [plus, purchase] = await Promise.all([hasPlusAccess(user.id), getPurchase(user.id)]);
  return (
    <>
      <PageHeader title="Mon compte" />

      <div className="grid items-start gap-x-16 gap-y-12 lg:grid-cols-2">
        <section className="border-t border-rule pt-5" aria-labelledby="identite">
          <h2 id="identite" className="mb-2 heading text-[22px]">
            Identité
          </h2>
          <dl className="divide-y divide-line">
            {rows.map((r) => (
              <div
                key={r.label}
                className="flex items-center justify-between gap-4 py-4 text-[15px]"
              >
                <dt className="text-muted">{r.label}</dt>
                <dd className="truncate font-semibold">{r.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="grid gap-12">
          {billingEnabled && (
            <section className="border-t border-rule pt-5" aria-labelledby="formule">
              <h2 id="formule" className="mb-2 heading text-[22px]">
                Formule {plus ? "Plus" : "gratuite"}
              </h2>
              <p className="text-[15px] text-muted">
                {plus
                  ? `Ouverte pour la saison ${CURRENT_SEASON}. Rien n’est reconduit.`
                  : "Votre dossier et son calcul. Plus ajoute les comparaisons et la déclaration case par case."}
              </p>
              {plus && canWithdraw(purchase) && (
                <Link href="/retractation" className="btn mt-5">
                  Renoncer au contrat ici
                </Link>
              )}
              {!plus && (
                <Link href="/tarifs" className="btn btn-primary mt-5">
                  Passer à Plus
                </Link>
              )}
            </section>
          )}
          {hasPassword && (
            <section className="border-t border-rule pt-5" aria-labelledby="mot-de-passe">
              <h2 id="mot-de-passe" className="mb-5 heading text-[22px]">
                Mot de passe
              </h2>
              <ChangePasswordForm />
            </section>
          )}
          <section className="border-t border-rule pt-5" aria-labelledby="suppression">
            <h2 id="suppression" className="mb-2 heading text-[22px]">
              Supprimer le compte
            </h2>
            <p className="mb-5 flex items-start gap-3 text-[15px] text-muted">
              <Icon name="security" className="size-6 shrink-0 text-(--accent)" />
              Vos données sont chiffrées dans votre navigateur : sans votre mot de passe ou votre
              kit de secours, personne ne peut les lire, pas même nous.
            </p>
            <DeleteAccount hasPassword={hasPassword} />
          </section>
        </div>
      </div>
    </>
  );
}
