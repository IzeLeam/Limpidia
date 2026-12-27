import { redirect } from "next/navigation";
import { requireSession } from "@/features/auth/session";
import { avisActifs } from "@/features/billing/emails";
import { SiteHeader } from "@/features/navigation/components/site-header";
import { EntetePage } from "@/components/layout/page-header";
import { Avis } from "@/features/feedback/components/feedback-form";

export const metadata = { title: "Donner mon avis" };

export default async function PageAvis() {
  const { user } = await requireSession();
  if (!avisActifs) redirect("/dossier");
  return (
    <>
      <SiteHeader user={user} />
      <main className="cadre flex-1 pt-6 pb-24">
        <EntetePage titre="Donner mon avis" texte="Un calcul qui semble faux, une question mal posée, une idée : tout est lu." />
        <Avis />
      </main>
    </>
  );
}
