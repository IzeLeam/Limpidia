import { getTaxParameters } from "@/features/tax-engine/tax-years";
import { amountOf, isCouple, type Answers } from "@/features/tax-form/answers";
import { CHILDCARE_BOXES, SHARED_CHILDCARE_BOXES } from "@/features/tax-form/boxes";

import { hasChildren, hasDependentChildren, hasSharedCustody, type Question } from "./question";

const CHILDREN = ["1er enfant", "2e enfant", "3e enfant"];

export const EXPENSE_QUESTIONS: Question[] = [
  {
    id: "donations",
    name: "Vos dons",
    item: "donné à une association",
    title: () => "Combien avez-vous donné ?",
    help: "Pour 100 € donnés, votre impôt baisse de 66 € à 75 €.",
    where: "Sur les reçus fiscaux envoyés par les associations.",
    fields: [
      {
        code: "7UD",
        label: "Aide aux personnes en difficulté (Restos du cœur, Secours populaire…)",
      },
      { code: "7UF", label: "Autres associations d'intérêt général" },
    ],
  },
  {
    id: "homeHelp",
    name: "Aide à domicile",
    item: "payé un ménage, du jardinage ou des cours à la maison",
    title: () => "Combien vous a coûté cette aide à domicile ?",
    help: "Une femme de ménage, un jardinier, une baby-sitter, un professeur particulier ? La moitié vous revient.",
    where: "Sur l'attestation fiscale du Cesu, de l'Urssaf ou de votre prestataire.",
    fields: [{ code: "7DB", label: "Sommes versées dans l'année" }],
  },
  {
    id: "childcare",
    name: "Garde d'enfants",
    item: "fait garder un enfant de moins de 6 ans",
    when: (answers) => amountOf(answers, "0CF") > 0 || hasSharedCustody(answers),
    title: () => "Combien avez-vous payé pour la garde ?",
    help: "Crèche, nounou ou garderie, une fois les aides de la CAF retirées. La moitié vous revient, jusqu'à un plafond.",
    where: "Sur l'attestation de la crèche ou de Pajemploi.",
    fields: [
      ...CHILDCARE_BOXES.map((code, i) => ({
        code,
        label: CHILDREN[i],
        when: (answers: Answers) => amountOf(answers, "0CF") > i,
      })),
      ...SHARED_CHILDCARE_BOXES.map((code, i) => ({
        code,
        label: `${CHILDREN[i]} en garde alternée`,
        when: (answers: Answers) => amountOf(answers, "0CH") > i,
      })),
    ],
  },
  {
    id: "schooling",
    name: "Scolarité",
    item: "eu un enfant au collège, au lycée ou en études supérieures",
    unit: "enfant",
    when: (answers) =>
      getTaxParameters(String(answers.taxYear)).reductions.schooling.middleSchool > 0 &&
      hasChildren(answers),
    title: () => "Où en sont vos enfants ?",
    help: "Chaque enfant scolarisé donne une réduction, sans justificatif à envoyer.",
    fields: [
      { code: "7EA", label: "Au collège", when: hasDependentChildren },
      { code: "7EC", label: "Au lycée", when: hasDependentChildren },
      { code: "7EF", label: "En études supérieures", when: hasDependentChildren },
      { code: "7EB", label: "Au collège, en garde alternée", when: hasSharedCustody },
      { code: "7ED", label: "Au lycée, en garde alternée", when: hasSharedCustody },
      { code: "7EG", label: "En études supérieures, en garde alternée", when: hasSharedCustody },
    ],
  },
  {
    id: "retirementPlan",
    name: "Épargne retraite",
    item: "versé sur un plan d'épargne retraite (PER)",
    title: () => "Combien avez-vous versé sur votre PER ?",
    help: "Ces versements se retirent de vos revenus. Il me faut aussi votre plafond : sans lui, rien n'est déduit.",
    where:
      "Les versements sont sur l'attestation de votre assureur ou de votre banque. Le plafond est sur votre dernier avis d'impôt, à la rubrique « Plafond épargne retraite ».",
    fields: [
      { code: "6NS", label: "Vos versements" },
      { code: "6PS", label: "Votre plafond de déduction" },
      { code: "6NT", label: "Versements de votre conjoint", when: isCouple },
      { code: "6PT", label: "Plafond de votre conjoint", when: isCouple },
    ],
  },
  {
    id: "alimony",
    name: "Pension versée",
    item: "versé une pension alimentaire",
    title: () => "Combien de pension alimentaire avez-vous versé ?",
    help: "Pour vos enfants après une séparation, ou pour un parent dans le besoin. Un enfant en garde alternée ou rattaché à votre foyer ne compte pas.",
    where: "Additionnez vos virements de l'année.",
    fields: [
      { code: "6EL", label: "À un enfant majeur" },
      { code: "6GU", label: "Pour un enfant mineur, un ex-conjoint ou un parent" },
    ],
  },
  {
    id: "unionDues",
    name: "Cotisation syndicale",
    item: "cotisé à un syndicat",
    title: () => "Combien avez-vous cotisé à un syndicat ?",
    help: "66 % vous reviennent, dans la limite de 1 % de votre salaire.",
    where: "Sur le reçu fiscal de votre syndicat.",
    fields: [
      { code: "7AC", label: "Votre cotisation" },
      { code: "7AE", label: "Cotisation de votre conjoint", when: isCouple },
    ],
  },
];
