import { WITHDRAWAL_DAYS } from "@/config/limits";

const QUESTIONS = [
  ["Est-ce un abonnement ?", "Non. Vous payez une fois pour la saison, rien n’est reconduit."],
  [
    "Que deviennent mes comparaisons ensuite ?",
    "Elles restent dans votre compte. Plus sert à en créer de nouvelles.",
  ],
  [
    "Et si je change d’avis ?",
    `Vous pouvez renoncer à votre achat pendant ${WITHDRAWAL_DAYS} jours depuis la page Mon compte. Vous êtes remboursé en totalité.`,
  ],
  [
    "Qui voit mes revenus ?",
    "Personne d’autre que vous : votre dossier est chiffré dans votre navigateur. Stripe encaisse le paiement et ne reçoit rien de votre dossier.",
  ],
];

export function PricingQuestions() {
  return (
    <section className="mt-16" aria-labelledby="questions">
      <h2 id="questions" className="heading text-3xl">
        Questions
      </h2>
      <dl className="mt-5 grid gap-x-12 lg:grid-cols-2">
        {QUESTIONS.map(([question, answer]) => (
          <div key={question} className="border-t border-rule py-5">
            <dt className="font-semibold">{question}</dt>
            <dd className="mt-1 max-w-prose text-muted">{answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
