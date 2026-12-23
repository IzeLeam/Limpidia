import { headers } from "next/headers";
import { requireSession } from "@/lib/session";
import { auth } from "@/lib/auth";
import { SAISON, aAcces, paiementActif } from "@/lib/paiement";
import { SiteHeader } from "@/components/site-header";
import { ChangePasswordForm, DeleteAccount } from "@/components/account-settings";
import { Picto } from "@/components/pictos";

export const metadata = { title: "Compte" };

export default async function Compte() {
  const { user } = await requireSession();
  const accounts = await auth.api.listUserAccounts({ headers: await headers() });
  const hasPassword = accounts.some((a) => a.providerId === "credential");
  const rows = [
    { label: "Nom", value: user.name },
    { label: "Adresse e-mail", value: user.email },
    { label: "Rôle", value: user.role === "admin" ? "Administrateur" : "Membre" },
    ...(paiementActif ? [{ label: `Saison ${SAISON}`, value: (await aAcces(user.id)) ? "Débloquée" : "Dossier gratuit" }] : []),
  ];
  return (
    <>
      <SiteHeader user={user} />
      <main className="cadre flex-1 pt-6 pb-24">
        <h1 className="titre text-[clamp(2.25rem,3.4vw,3rem)]">Compte</h1>

        <div className="mt-10 grid items-start gap-x-16 gap-y-12 lg:grid-cols-2">
          <section className="border-t border-rule pt-5" aria-labelledby="identite">
            <h2 id="identite" className="titre mb-2 text-[22px]">Identité</h2>
            <dl className="divide-y divide-line">
              {rows.map((r) => (
                <div key={r.label} className="flex items-center justify-between gap-4 py-4 text-[15px]">
                  <dt className="text-muted">{r.label}</dt>
                  <dd className="truncate font-semibold">{r.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="grid gap-12">
            {hasPassword && (
              <section className="border-t border-rule pt-5" aria-labelledby="mot-de-passe">
                <h2 id="mot-de-passe" className="titre mb-5 text-[22px]">Mot de passe</h2>
                <ChangePasswordForm />
              </section>
            )}
            <section className="border-t border-rule pt-5" aria-labelledby="suppression">
              <h2 id="suppression" className="titre mb-2 text-[22px]">Supprimer le compte</h2>
              <p className="mb-5 flex items-start gap-3 text-[15px] text-muted">
                <Picto nom="securite" className="size-6 shrink-0 text-foreground" />
                Vos données sont chiffrées dans votre navigateur : sans votre mot de passe ou votre kit de secours, personne ne peut les lire, pas même nous.
              </p>
              <DeleteAccount hasPassword={hasPassword} />
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
