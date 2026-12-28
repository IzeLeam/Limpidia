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

export function PricingQuestions() {
  return (
    <section className="mt-[clamp(3rem,8vh,5rem)]" aria-labelledby="questions">
      <h2 id="questions" className="heading text-[1.75rem]">
        Questions
      </h2>
      <dl className="mt-5 grid gap-x-[clamp(1.5rem,4vw,4rem)] min-[900px]:grid-cols-2">
        {QUESTIONS.map(([question, answer]) => (
          <div key={question} className="border-t border-rule py-5">
            <dt className="font-semibold">{question}</dt>
            <dd className="mt-1 max-w-[58ch] text-muted">{answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
