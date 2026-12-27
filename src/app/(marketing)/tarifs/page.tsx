import { redirect } from "next/navigation";

import { PageHeader } from "@/components/layout/page-header";
import { getSession } from "@/features/auth/session";
import { getOffer, billingEnabled } from "@/features/billing/billing";
import { Plans } from "@/features/billing/components/plans";

export const metadata = {
  title: "Tarifs",
  description:
    "Le dossier et le calcul de l’impôt sont gratuits. Plus ouvre les comparaisons et la déclaration case par case, en un seul paiement par saison.",
};

const QUESTIONS = [
  ["Est-ce un abonnement ?", "Non. Vous payez une fois pour la saison, rien n’est reconduit."],
  [
    "Que deviennent mes comparaisons ensuite ?",
    "Elles restent dans votre compte. Plus sert à en créer de nouvelles.",
  ],
  [
    "Et si je change d’avis ?",
    "Vous pouvez renoncer à votre achat pendant 14 jours depuis la page Mon compte. Vous êtes remboursé en totalité.",
  ],
  [
    "Qui voit mes revenus ?",
    "Personne d’autre que vous : votre dossier est chiffré dans votre navigateur. Stripe encaisse le paiement et ne reçoit rien de votre dossier.",
  ],
];

export default async function PricingPage({ searchParams }: PageProps<"/tarifs">) {
  // La session d'abord : sans elle, la page serait figée à la construction, où les clés Stripe sont absentes
  const user = (await getSession())?.user;
  if (!billingEnabled) redirect("/");
  const offer = await getOffer(user?.id),
    { hasAccess } = offer;
  // attente : revenu de Stripe avant que le paiement soit confirmé. Pas de bouton, pour ne pas payer deux fois.
  const awaitingPayment = !!(await searchParams).pending && !!user && !hasAccess;
  return (
    <>
      <main className="page-container flex-1 pt-6 pb-24">
        {awaitingPayment ? (
          <>
            <PageHeader title="Paiement en attente" />
            <p className="max-w-[60ch] text-[17px]">
              Ce paiement n’est pas confirmé. S’il vient d’être fait, Plus s’ouvrira tout seul :{" "}
              <a href="/tarifs?pending=1" className="text-link">
                vérifier à nouveau
              </a>
              .
            </p>
          </>
        ) : (
          <>
            <PageHeader
              title="Tarifs"
              text="Calculer votre impôt est gratuit. Plus vous aide à décider et à déclarer."
            />
            <Plans offer={offer} member={user ? { plus: hasAccess } : null} headingLevel="h2" />
            <section className="questions" aria-labelledby="questions">
              <h2 id="questions" className="heading">
                Questions
              </h2>
              <dl>
                {QUESTIONS.map(([q, r]) => (
                  <div key={q}>
                    <dt>{q}</dt>
                    <dd>{r}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </>
        )}
      </main>
    </>
  );
}
