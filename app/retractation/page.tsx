import Link from "next/link";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { RETRACTATION_JOURS } from "@/lib/limites";
import { lireAchat, paiementActif, retractable } from "@/lib/paiement";
import { SiteHeader } from "@/components/site-header";
import { EntetePage } from "@/components/entete-page";
import { Retractation } from "@/components/retractation";

export const metadata = { title: "Renoncer à mon achat" };

export default async function PageRetractation() {
  const { user } = await requireSession();
  if (!paiementActif) redirect("/compte");
  const achat = await lireAchat(user.id);
  return (
    <>
      <SiteHeader user={user} />
      <main className="cadre flex-1 pt-6 pb-24">
        <EntetePage titre="Renoncer à mon achat" />
        {achat?.retracteLe ? (
          <p className="max-w-[60ch] text-[17px]">Votre rétractation est enregistrée. Le remboursement arrive sous 14 jours au plus.</p>
        ) : achat && retractable(achat) ? (
          <Retractation nom={user.name} email={user.email} contrat={`Formule Plus, saison ${achat.saison}`}
            achete={achat.createdAt.toLocaleDateString("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" })} />
        ) : (
          <p className="max-w-[60ch] text-[17px]">
            Aucun achat à annuler. Un achat peut l’être pendant {RETRACTATION_JOURS} jours. <Link href="/compte" className="lien">Revenir à mon compte</Link>
          </p>
        )}
      </main>
    </>
  );
}
