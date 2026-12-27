import { getTaxParameters } from "@/features/tax-engine/tax-years";
import { amountOf, isCouple } from "@/features/tax-form/answers";

import { type Question } from "./question";

export const INCOME_QUESTIONS: Question[] = [
  {
    id: "pensions",
    name: "Retraite et chômage",
    item: "touché une retraite ou le chômage",
    title: () => "Retraite ou chômage : combien avez-vous touché ?",
    where:
      "Sur l'attestation fiscale de votre caisse de retraite, ou dans votre espace France Travail.",
    fields: [
      { code: "1AS", label: "Votre retraite" },
      { code: "1AP", label: "Votre chômage" },
      { code: "1BS", label: "Retraite de votre conjoint", when: isCouple },
      { code: "1BP", label: "Chômage de votre conjoint", when: isCouple },
    ],
  },
  {
    id: "untaxedIn2025",
    name: "Impôt de l'an dernier",
    when: (answers) =>
      getTaxParameters(String(answers.taxYear)).incomeYear === 2026 &&
      amountOf(answers, "1AS") + amountOf(answers, "1BS") > 0,
    title: () => "Étiez-vous déjà à la retraite en 2025, sans impôt à payer cette année-là ?",
    help: "Si oui, vous gardez cette année l'abattement complet sur vos retraites. Sinon, il est limité à 1 000 € pour le foyer.",
    where:
      "Sur votre avis d'impôt 2026 sur les revenus 2025 : l'impôt sur le revenu y est nul ou inférieur à 61 €.",
    options: [
      { id: "yes", label: "Oui", answers: { notTaxable2025: true } },
      { id: "no", label: "Non", answers: { notTaxable2025: false } },
    ],
  },
  {
    id: "rents",
    name: "Loyers reçus",
    item: "reçu des loyers",
    title: () => "Combien de loyers avez-vous reçus ?",
    help: "Un appartement que vous louez vide, par exemple : 30 % se retirent pour vos frais. Au-delà de 15 000 € de loyers, passez : cela se remplit dans le dossier.",
    where: "Additionnez les loyers encaissés dans l'année, sans les charges.",
    fields: [{ code: "4BE", label: "Loyers bruts" }],
  },
  {
    id: "investments",
    name: "Placements",
    item: "touché des dividendes ou des intérêts",
    title: () => "Combien vos placements vous ont-ils rapporté ?",
    help: "Ne comptez pas le livret A, le LDDS ni le LEP : ils ne sont pas imposés.",
    where: "Sur l'imprimé fiscal unique (IFU) que votre banque envoie en début d'année.",
    fields: [
      { code: "2DC", label: "Dividendes" },
      { code: "2TR", label: "Intérêts" },
    ],
  },
];
