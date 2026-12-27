import { isCouple } from "@/features/tax-form/answers";

import { hasChildren, type Question } from "./question";

export const HOUSEHOLD_QUESTIONS: Question[] = [
  {
    id: "familyStatus",
    name: "Votre situation",
    title: () => "Quelle est votre situation ?",
    help: "Comptez deux ou trois minutes. Passez ce que vous ne savez pas : tout se modifie ensuite.",
    options: [
      { id: "single", label: "Célibataire", answers: { familyStatus: "C" } },
      { id: "married", label: "Marié(e)", answers: { familyStatus: "M" } },
      { id: "civilPartnership", label: "Pacsé(e)", answers: { familyStatus: "O" } },
      {
        id: "unmarriedCouple",
        label: "En couple, sans mariage ni pacs",
        answers: { familyStatus: "C", "0BT": false },
        note: "Pour les impôts, chacun fait sa propre déclaration. Ce dossier ne parle donc que de vous : votre salaire, vos enfants à charge, vos dépenses.",
      },
      { id: "divorced", label: "Divorcé(e) ou séparé(e)", answers: { familyStatus: "D" } },
      { id: "widowed", label: "Veuf ou veuve", answers: { familyStatus: "V" } },
    ],
  },
  {
    id: "wages",
    name: "Votre salaire",
    slider: true,
    title: (incomeYear) => `Combien avez-vous gagné en ${incomeYear} ?`,
    help: "Une estimation suffit. Pas de salaire cette année ? Laissez vide.",
    where:
      "Sur la fiche de paie de décembre, le cumul annuel « net imposable ». Sinon, celui d'un mois multiplié par douze.",
    fields: [{ code: "1AJ", label: "Salaire net imposable de l'année" }],
  },
  {
    id: "partnerWages",
    name: "Salaire de votre conjoint",
    slider: true,
    when: isCouple,
    title: () => "Et votre conjoint ou partenaire ?",
    help: "Vous faites une déclaration commune : les deux salaires comptent ensemble.",
    where: "Sur sa fiche de paie de décembre, le cumul annuel « net imposable ».",
    fields: [{ code: "1BJ", label: "Salaire net imposable de l'année" }],
  },
  {
    id: "children",
    name: "Vos enfants",
    unit: "enfant",
    title: () => "Avez-vous des enfants à charge ?",
    help: "Votre enfant étudiant compte aussi : il peut être rattaché s'il a moins de 25 ans, ou moins de 21 ans sans études.",
    fields: [
      { code: "0CF", label: "Enfants mineurs" },
      { code: "0CH", label: "Enfants en garde alternée" },
      { code: "0DJ", label: "Enfants majeurs rattachés" },
    ],
  },
  {
    id: "singleParent",
    name: "Parent isolé",
    when: (answers, choices) =>
      (answers.familyStatus === "C" || answers.familyStatus === "D") &&
      choices.familyStatus !== "unmarriedCouple" &&
      hasChildren(answers),
    title: () => "Élevez-vous vos enfants sans autre adulte à la maison ?",
    help: "Séparé, divorcé ou jamais marié : si vous vivez seul avec eux, l'impôt baisse. En couple, même sans être marié, répondez non.",
    options: [
      { id: "yes", label: "Oui", answers: { "0BT": true } },
      { id: "no", label: "Non", answers: { "0BT": false } },
    ],
  },
];
