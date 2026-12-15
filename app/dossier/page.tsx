import { requireSession } from "@/lib/session";
import { lireDossier } from "@/lib/dossiers";
import { saison } from "@/lib/fiscal/formulaire";
import { SiteHeader } from "@/components/site-header";
import { EditeurDossier } from "@/components/simulateur/editeur-dossier";

export const metadata = { title: "Mon dossier" };

export default async function PageDossier({ searchParams }: PageProps<"/dossier">) {
  const { user } = await requireSession();
  const annee = saison((await searchParams).saison);
  const { saisie, reprise } = await lireDossier(user.id, annee);
  return (
    <>
      <SiteHeader user={user} />
      <main className="cadre flex-1 pt-6 pb-24">
        {/* key : changer d'année repart d'un éditeur neuf (saisie et enregistrement de cette année) */}
        <EditeurDossier key={annee} initial={saisie} reprise={reprise} />
      </main>
    </>
  );
}
