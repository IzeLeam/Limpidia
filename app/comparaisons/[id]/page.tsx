import { notFound } from "next/navigation";
import { requireSession } from "@/lib/session";
import { lireComparaison, lireDossier } from "@/lib/dossiers";
import { vierge } from "@/lib/fiscal/formulaire";
import { SiteHeader } from "@/components/site-header";
import { EditeurComparaison } from "@/components/simulateur/editeur-comparaison";

export const metadata = { title: "Comparaison" };

export default async function PageComparaison({ params }: PageProps<"/comparaisons/[id]">) {
  const { user } = await requireSession();
  const { id } = await params;
  const [dossier, comparaison] = await Promise.all([lireDossier(user.id), lireComparaison(user.id, id)]);
  if (!comparaison) notFound();
  return (
    <>
      <SiteHeader user={user} />
      <main className="cadre flex-1 pt-6 pb-24">
        <EditeurComparaison id={id} nomInitial={comparaison.nom} base={dossier ?? vierge()} modificationsInitiales={comparaison.modifications} />
      </main>
    </>
  );
}
