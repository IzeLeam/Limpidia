import { requireSession } from "@/features/auth/session";
import { aMotDePasse, lireCle, lireDossier } from "@/features/vault/queries";
import { lireOffre } from "@/features/billing/billing";
import { SiteHeader } from "@/features/navigation/components/site-header";
import { EntetePage } from "@/components/layout/page-header";
import { Coffre } from "@/features/vault/components/vault-gate";
import { DeclarationChiffree } from "@/features/declaration/components/declaration-checklist";

export const metadata = { title: "Déclaration" };

export default async function PageDeclaration() {
  const { user } = await requireSession();
  const [cle, hasPassword, dossier, offre] = await Promise.all([lireCle(user.id), aMotDePasse(user.id), lireDossier(user.id), lireOffre(user.id)]);
  return (
    <>
      <SiteHeader user={user} />
      <main className="simu cadre flex-1 pt-6 pb-24">
        <EntetePage titre="Déclaration" texte="Les cases de votre dossier, à recopier sur impots.gouv.fr." />
        <Coffre userId={user.id} cle={cle} hasPassword={hasPassword}>
          <DeclarationChiffree donnees={dossier} offre={offre} admin={user.role === "admin"} />
        </Coffre>
      </main>
    </>
  );
}
