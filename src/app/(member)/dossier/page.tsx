import { requireSession } from "@/features/auth/session";
import { aMotDePasse, lireCle, lireDossier } from "@/features/vault/queries";
import { SiteHeader } from "@/features/navigation/components/site-header";
import { Coffre } from "@/features/vault/components/vault-gate";
import { DossierChiffre } from "@/features/tax-file/components/tax-file-editor";

export const metadata = { title: "Mon dossier" };

export default async function PageDossier() {
  const { user } = await requireSession();
  const [cle, hasPassword, dossier] = await Promise.all([lireCle(user.id), aMotDePasse(user.id), lireDossier(user.id)]);
  return (
    <>
      <SiteHeader user={user} />
      <main className="cadre flex-1 pt-6 pb-24">
        <Coffre userId={user.id} cle={cle} hasPassword={hasPassword}>
          <DossierChiffre donnees={dossier} />
        </Coffre>
      </main>
    </>
  );
}
