// Le guide : les questions posées pour remplir le dossier, dans l'ordre, et les cases qu'elles écrivent.
// Il n'a pas de données à lui : tout est lu et écrit dans la saisie, le formulaire reste la seule source.
import {
  INTEGER_BOXES,
  CHILDCARE_BOXES,
  SHARED_CHILDCARE_BOXES,
  parseAmount,
  getTaxParameters,
  validateAnswers,
  blankAnswers,
  type Answers,
} from "@/features/tax-form/model";
import { formatEuros } from "@/lib/format";

export type Field = { code: string; label: string; when?: (s: Answers) => boolean };
export type Option = { id: string; label: string; note?: string; answers: Answers };
export type Context = { incomeYear: number; couple: boolean };
export type Question = {
  id: string;
  name: string; // sur le relevé
  title: (c: Context) => string;
  help?: string;
  where?: string; // où trouver le chiffre
  when?: (s: Answers, choices: Choices) => boolean;
  item?: string; // posée seulement si cette ligne de la liste est cochée
  options?: Option[];
  fields?: Field[];
  slider?: boolean;
  unit?: string;
};
export type Choices = Record<string, string>; // question → option choisie pendant cette visite

const count = (s: Answers, code: string) => parseAmount(s[code]) || 0;
const couple = (s: Answers) => s.familyStatus === "M" || s.familyStatus === "O";
const aCharge = (s: Answers) => count(s, "0CF") + count(s, "0DJ") > 0;
const alternee = (s: Answers) => count(s, "0CH") > 0;
const ORDINALS = ["1er enfant", "2e enfant", "3e enfant"];

export const QUESTIONS: Question[] = [
  {
    id: "familyStatus",
    name: "Votre situation",
    title: () => "Quelle est votre situation ?",
    help: "Comptez deux ou trois minutes. Passez ce que vous ne savez pas : tout se modifie ensuite.",
    options: [
      { id: "single", label: "Célibataire", answers: { familyStatus: "C" } },
      { id: "marie", label: "Marié(e)", answers: { familyStatus: "M" } },
      { id: "pacse", label: "Pacsé(e)", answers: { familyStatus: "O" } },
      {
        id: "union",
        label: "En couple, sans mariage ni pacs",
        answers: { familyStatus: "C", "0BT": false },
        note: "Pour les impôts, chacun fait sa propre déclaration. Ce dossier ne parle donc que de vous : votre salaire, vos enfants à charge, vos dépenses.",
      },
      { id: "divorce", label: "Divorcé(e) ou séparé(e)", answers: { familyStatus: "D" } },
      { id: "veuf", label: "Veuf ou veuve", answers: { familyStatus: "V" } },
    ],
  },
  {
    id: "salaire",
    name: "Votre salaire",
    slider: true,
    title: (c) => `Combien avez-vous gagné en ${c.incomeYear} ?`,
    help: "Une estimation suffit. Pas de salaire cette année ? Laissez vide.",
    where:
      "Sur la fiche de paie de décembre, le cumul annuel « net imposable ». Sinon, celui d'un mois multiplié par douze.",
    fields: [{ code: "1AJ", label: "Salaire net imposable de l'année" }],
  },
  {
    id: "salaire2",
    name: "Salaire de votre conjoint",
    slider: true,
    when: couple,
    title: () => "Et votre conjoint ou partenaire ?",
    help: "Vous faites une déclaration commune : les deux salaires comptent ensemble.",
    where: "Sur sa fiche de paie de décembre, le cumul annuel « net imposable ».",
    fields: [{ code: "1BJ", label: "Salaire net imposable de l'année" }],
  },
  {
    id: "enfants",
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
    id: "isole",
    name: "Parent isolé",
    when: (s, choices) =>
      (s.familyStatus === "C" || s.familyStatus === "D") &&
      choices.familyStatus !== "union" &&
      (aCharge(s) || alternee(s)),
    title: () => "Élevez-vous vos enfants sans autre adulte à la maison ?",
    help: "Séparé, divorcé ou jamais marié : si vous vivez seul avec eux, l'impôt baisse. En couple, même sans être marié, répondez non.",
    options: [
      { id: "oui", label: "Oui", answers: { "0BT": true } },
      { id: "non", label: "Non", answers: { "0BT": false } },
    ],
  },
  {
    id: "liste",
    name: "Votre année",
    title: (c) => `En ${c.incomeYear}, avez-vous…`,
    help: "Cochez ce qui vous concerne, on ne vous demandera que le montant.",
  },
  {
    id: "retraite",
    name: "Retraite et chômage",
    item: "touché une retraite ou le chômage",
    title: () => "Retraite ou chômage : combien avez-vous touché ?",
    where:
      "Sur l'attestation fiscale de votre caisse de retraite, ou dans votre espace France Travail.",
    fields: [
      { code: "1AS", label: "Votre retraite" },
      { code: "1AP", label: "Votre chômage" },
      { code: "1BS", label: "Retraite de votre conjoint", when: couple },
      { code: "1BP", label: "Chômage de votre conjoint", when: couple },
    ],
  },
  {
    id: "retraite2025",
    name: "Impôt de l'an dernier",
    when: (s) =>
      getTaxParameters(String(s.taxYear)).incomeYear === 2026 &&
      count(s, "1AS") + count(s, "1BS") > 0,
    title: () => "Étiez-vous déjà à la retraite en 2025, sans impôt à payer cette année-là ?",
    help: "Si oui, vous gardez cette année l'abattement complet sur vos retraites. Sinon, il est limité à 1 000 € pour le foyer.",
    where:
      "Sur votre avis d'impôt 2026 sur les revenus 2025 : l'impôt sur le revenu y est nul ou inférieur à 61 €.",
    options: [
      { id: "oui", label: "Oui", answers: { notTaxable2025: true } },
      { id: "non", label: "Non", answers: { notTaxable2025: false } },
    ],
  },
  {
    id: "loyers",
    name: "Loyers reçus",
    item: "reçu des loyers",
    title: () => "Combien de loyers avez-vous reçus ?",
    help: "Un appartement que vous louez vide, par exemple : 30 % se retirent pour vos frais. Au-delà de 15 000 € de loyers, passez : cela se remplit dans le dossier.",
    where: "Additionnez les loyers encaissés dans l'année, sans les charges.",
    fields: [{ code: "4BE", label: "Loyers bruts" }],
  },
  {
    id: "placements",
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
  {
    id: "dons",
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
    id: "domicile",
    name: "Aide à domicile",
    item: "payé un ménage, du jardinage ou des cours à la maison",
    title: () => "Combien vous a coûté cette aide à domicile ?",
    help: "Une femme de ménage, un jardinier, une baby-sitter, un professeur particulier ? La moitié vous revient.",
    where: "Sur l'attestation fiscale du Cesu, de l'Urssaf ou de votre prestataire.",
    fields: [{ code: "7DB", label: "Sommes versées dans l'année" }],
  },
  {
    id: "garde",
    name: "Garde d'enfants",
    item: "fait garder un enfant de moins de 6 ans",
    when: (s) => count(s, "0CF") > 0 || alternee(s),
    title: () => "Combien avez-vous payé pour la garde ?",
    help: "Crèche, nounou ou garderie, une fois les aides de la CAF retirées. La moitié vous revient, jusqu'à un plafond.",
    where: "Sur l'attestation de la crèche ou de Pajemploi.",
    fields: [
      ...CHILDCARE_BOXES.map((code, i) => ({
        code,
        label: ORDINALS[i],
        when: (s: Answers) => count(s, "0CF") > i,
      })),
      ...SHARED_CHILDCARE_BOXES.map((code, i) => ({
        code,
        label: `${ORDINALS[i]} en garde alternée`,
        when: (s: Answers) => count(s, "0CH") > i,
      })),
    ],
  },
  {
    id: "etudes",
    name: "Scolarité",
    item: "eu un enfant au collège, au lycée ou en études supérieures",
    unit: "enfant",
    when: (s) =>
      getTaxParameters(String(s.taxYear)).reductions.schooling.middleSchool > 0 &&
      (aCharge(s) || alternee(s)),
    title: () => "Où en sont vos enfants ?",
    help: "Chaque enfant scolarisé donne une réduction, sans justificatif à envoyer.",
    fields: [
      { code: "7EA", label: "Au collège", when: aCharge },
      { code: "7EC", label: "Au lycée", when: aCharge },
      { code: "7EF", label: "En études supérieures", when: aCharge },
      { code: "7EB", label: "Au collège, en garde alternée", when: alternee },
      { code: "7ED", label: "Au lycée, en garde alternée", when: alternee },
      { code: "7EG", label: "En études supérieures, en garde alternée", when: alternee },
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
      { code: "6NT", label: "Versements de votre conjoint", when: couple },
      { code: "6PT", label: "Plafond de votre conjoint", when: couple },
    ],
  },
  {
    id: "pension",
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
    id: "syndicat",
    name: "Cotisation syndicale",
    item: "cotisé à un syndicat",
    title: () => "Combien avez-vous cotisé à un syndicat ?",
    help: "66 % vous reviennent, dans la limite de 1 % de votre salaire.",
    where: "Sur le reçu fiscal de votre syndicat.",
    fields: [
      { code: "7AC", label: "Votre cotisation" },
      { code: "7AE", label: "Cotisation de votre conjoint", when: couple },
    ],
  },
  {
    id: "preleve",
    name: "Déjà prélevé",
    title: () => "Combien vous a\u2060-\u2060t\u2060-\u2060on déjà prélevé ?",
    help: "C'est l'impôt déjà pris sur votre salaire ou sur votre compte. Avec lui, vous saurez ce qu'il reste à payer, ou ce qu'on vous rend.",
    where:
      "Sur la fiche de paie de décembre, le cumul annuel « impôt sur le revenu prélevé à la source ».",
    fields: [
      { code: "8HV", label: "Prélèvement à la source de l'année" },
      { code: "8IV", label: "Prélèvement à la source de votre conjoint", when: couple },
      {
        code: "8HW",
        label: "Acomptes d'impôt pris sur votre compte pour vos loyers",
        when: (s) => count(s, "4BE") + count(s, "4BA") > 0,
      },
    ],
  },
];

export const questionCodes = (q: Question) => [
  ...new Set([
    ...(q.options ?? []).flatMap((o) => Object.keys(o.answers)),
    ...(q.fields ?? []).map((c) => c.code),
  ]),
];
const GUIDE_CODES = QUESTIONS.flatMap(questionCodes);
const BLANK_ANSWERS = blankAnswers();

export const clearQuestion = (s: Answers, q: Question): Answers => ({
  ...s,
  ...Object.fromEntries(questionCodes(q).map((c) => [c, BLANK_ANSWERS[c]])),
});

export const isAnswered = (s: Answers, q: Question) =>
  questionCodes(q).some((c) =>
    typeof BLANK_ANSWERS[c] === "boolean"
      ? s[c] === true
      : c === "familyStatus"
        ? s[c] !== BLANK_ANSWERS[c]
        : count(s, c) > 0,
  );

// Les lignes de la liste à cocher, puis les questions à poser, selon ce qui a déjà été répondu
export const checklistItems = (s: Answers, choices: Choices = {}) =>
  QUESTIONS.filter((q) => q.item && (!q.when || q.when(s, choices)));
export const activeQuestions = (s: Answers, checkedItems: string[], choices: Choices = {}) =>
  QUESTIONS.filter(
    (q) => (!q.when || q.when(s, choices)) && (!q.item || checkedItems.includes(q.id)),
  );

// Corriger une réponse peut en rendre une autre impossible (garde de deux enfants, puis un seul à charge) :
// la question concernée est vidée, sinon son erreur, hors de vue, bloquerait le calcul.
export function clearInvalidAnswers(s: Answers, currentQuestion: Question): Answers {
  const { errors } = validateAnswers(s);
  return QUESTIONS.filter(
    (q) => q !== currentQuestion && questionCodes(q).some((c) => errors[c]),
  ).reduce(clearQuestion, s);
}

// Ce que chaque réponse ajoute ou retire à l'impôt, dans l'ordre des questions. Les écarts partent du dossier sans
// les réponses du guide et s'additionnent jusqu'à l'impôt affiché ; null quand le calcul est impossible.
export function questionEffects(s: Answers, questions: Question[]): (number | null)[] {
  const tax = (x: Answers) => validateAnswers(x).result?.netTax ?? null;
  let cumulative: Answers = {
    ...s,
    ...Object.fromEntries(GUIDE_CODES.map((c) => [c, BLANK_ANSWERS[c]])),
  };
  let before = tax(cumulative);
  return questions.map((q) => {
    cumulative = { ...cumulative, ...Object.fromEntries(questionCodes(q).map((c) => [c, s[c]])) };
    const after = tax(cumulative);
    const difference =
      before === null || after === null ? null : Math.round(after) - Math.round(before);
    before = after;
    return difference;
  });
}

// La réponse en quelques mots, pour le relevé
export function answerText(s: Answers, q: Question, choices: Choices = {}): string {
  const option =
    q.options?.find((o) => o.id === choices[q.id]) ??
    q.options?.find((o) => Object.entries(o.answers).every(([c, v]) => s[c] === v));
  if (option) return option.label;
  const fields = (q.fields ?? []).filter((c) => !c.when || c.when(s));
  // Le plafond du PER n'est pas une dépense : il ne s'ajoute pas aux versements
  const total = fields
    .filter((c) => !c.code.startsWith("6P"))
    .reduce((t, c) => t + count(s, c.code), 0);
  return fields.every((c) => INTEGER_BOXES.includes(c.code))
    ? `${total} ${q.unit}${total > 1 ? "s" : ""}`
    : formatEuros(total);
}
