import { notFound } from "next/navigation";
import { requireSession } from "@/lib/session";
import { aMotDePasse, lireCle, lireComparaison, lireDossier } from "@/lib/dossiers";
import { SiteHeader } from "@/components/site-header";
import { Coffre } from "@/components/coffre";
import { ComparaisonChiffree } from "@/components/simulateur/editeur-comparaison";

export const metadata = { title: "Comparaison" };

export default async function PageComparaison({ params }: PageProps<"/comparaisons/[id]">) {
  const { user } = await requireSession();
  const { id } = await params;
  const [cle, hasPassword, dossier, comparaison] = await Promise.all([
    lireCle(user.id), aMotDePasse(user.id), lireDossier(user.id), lireComparaison(user.id, id),
  ]);
  if (!comparaison) notFound();
  return (
    <>
      <SiteHeader user={user} />
      <main className="cadre flex-1 pt-6 pb-24">
        <Coffre userId={user.id} cle={cle} hasPassword={hasPassword}>
          <ComparaisonChiffree id={id} dossier={dossier} donnees={comparaison.donnees} />
        </Coffre>
      </main>
    </>
  );
}
