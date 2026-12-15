import { requireSession } from "@/lib/session";
import { lireDossier } from "@/lib/dossiers";
import { vierge } from "@/lib/fiscal/formulaire";
import { SiteHeader } from "@/components/site-header";
import { EditeurDossier } from "@/components/simulateur/editeur-dossier";

export const metadata = { title: "Mon dossier" };

export default async function PageDossier() {
  const { user } = await requireSession();
  const dossier = await lireDossier(user.id);
  return (
    <>
      <SiteHeader user={user} />
      <main className="cadre flex-1 pt-6 pb-24">
        <EditeurDossier initial={dossier ?? vierge()} existe={dossier !== null} />
      </main>
    </>
  );
}
