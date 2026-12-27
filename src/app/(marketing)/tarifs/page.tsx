import { redirect } from "next/navigation";
import { getSession } from "@/features/auth/session";
import { lireOffre, paiementActif } from "@/features/billing/billing";
import { SiteHeader } from "@/features/navigation/components/site-header";
import { PiedDePage } from "@/components/layout/site-footer";
import { EntetePage } from "@/components/layout/page-header";
import { Formules } from "@/features/billing/components/plans";

export const metadata = { title: "Tarifs", description: "Le dossier et le calcul de l’impôt sont gratuits. Plus ouvre les comparaisons et la déclaration case par case, en un seul paiement par saison." };

const QUESTIONS = [
  ["Est-ce un abonnement ?", "Non. Vous payez une fois pour la saison, rien n’est reconduit."],
  ["Que deviennent mes comparaisons ensuite ?", "Elles restent dans votre compte. Plus sert à en créer de nouvelles."],
  ["Et si je change d’avis ?", "Vous pouvez renoncer à votre achat pendant 14 jours depuis la page Mon compte. Vous êtes remboursé en totalité."],
  ["Qui voit mes revenus ?", "Personne d’autre que vous : votre dossier est chiffré dans votre navigateur. Stripe encaisse le paiement et ne reçoit rien de votre dossier."],
];

export default async function PageTarifs({ searchParams }: PageProps<"/tarifs">) {
  // La session d'abord : sans elle, la page serait figée à la construction, où les clés Stripe sont absentes
  const user = (await getSession())?.user;
  if (!paiementActif) redirect("/");
  const offre = await lireOffre(user?.id), { acces } = offre;
  // attente : revenu de Stripe avant que le paiement soit confirmé. Pas de bouton, pour ne pas payer deux fois.
  const attente = !!(await searchParams).attente && !!user && !acces;
  return (
    <>
      <SiteHeader user={user} />
      <main className="cadre flex-1 pt-6 pb-24">
        {attente ? (
          <>
            <EntetePage titre="Paiement en attente" />
            <p className="max-w-[60ch] text-[17px]">
              Ce paiement n’est pas confirmé. S’il vient d’être fait, Plus s’ouvrira tout seul : <a href="/tarifs?attente=1" className="lien">vérifier à nouveau</a>.
            </p>
          </>
        ) : (
          <>
            <EntetePage titre="Tarifs" texte="Calculer votre impôt est gratuit. Plus vous aide à décider et à déclarer." />
            <Formules offre={offre} membre={user ? { plus: acces } : null} niveau="h2" />
            <section className="questions" aria-labelledby="questions">
              <h2 id="questions" className="titre">Questions</h2>
              <dl>
                {QUESTIONS.map(([q, r]) => <div key={q}><dt>{q}</dt><dd>{r}</dd></div>)}
              </dl>
            </section>
          </>
        )}
      </main>
      <PiedDePage />
    </>
  );
}
