import { requireSession } from "@/lib/session";
import { aMotDePasse, lireCle, lireDossier } from "@/lib/dossiers";
import { aAcces } from "@/lib/paiement";
import { SiteHeader } from "@/components/site-header";
import { Coffre } from "@/components/coffre";
import { DossierChiffre } from "@/components/simulateur/editeur-dossier";

export const metadata = { title: "Mon dossier" };

export default async function PageDossier() {
  const { user } = await requireSession();
  const [cle, hasPassword, dossier, acces] = await Promise.all([lireCle(user.id), aMotDePasse(user.id), lireDossier(user.id), aAcces(user.id)]);
  return (
    <>
      <SiteHeader user={user} />
      <main className="cadre flex-1 pt-6 pb-24">
        <Coffre userId={user.id} cle={cle} hasPassword={hasPassword}>
          <DossierChiffre donnees={dossier} acces={acces} />
        </Coffre>
      </main>
    </>
  );
}
