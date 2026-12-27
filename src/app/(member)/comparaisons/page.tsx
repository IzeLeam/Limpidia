import Link from "next/link";
import { requireSession } from "@/features/auth/session";
import { aMotDePasse, lireCle, lireDossier, listerComparaisons } from "@/features/vault/queries";
import { SAISON, lireOffre } from "@/features/billing/billing";
import { SiteHeader } from "@/features/navigation/components/site-header";
import { EntetePage } from "@/components/layout/page-header";
import { Coffre } from "@/features/vault/components/vault-gate";
import { ListeComparaisons } from "@/features/scenarios/components/scenario-list";

export const metadata = { title: "Comparaisons" };

export default async function PageComparaisons({ searchParams }: PageProps<"/comparaisons">) {
  const { user } = await requireSession();
  const [cle, hasPassword, dossier, comparaisons, offre] = await Promise.all([
    lireCle(user.id), aMotDePasse(user.id), lireDossier(user.id), listerComparaisons(user.id), lireOffre(user.id),
  ]);
  const { merci } = await searchParams; // retour d'un paiement confirmé

  return (
    <>
      <SiteHeader user={user} />
      <main className="simu cadre flex-1 pt-6 pb-24">
        {merci && offre.acces && (
          <p role="status" className="mb-8 border-y border-rule py-4 text-[17px]">
            <strong className="font-semibold">Merci, Plus est ouvert pour la saison {SAISON}.</strong> Créez une comparaison, ou préparez votre <Link href="/declaration" className="lien">déclaration</Link>.
          </p>
        )}
        <EntetePage titre="Comparaisons" texte="Changez une case et voyez l’écart. Votre dossier, lui, ne bouge pas." />
        <Coffre userId={user.id} cle={cle} hasPassword={hasPassword}>
          <ListeComparaisons dossier={dossier} comparaisons={comparaisons} offre={offre} />
        </Coffre>
      </main>
    </>
  );
}
