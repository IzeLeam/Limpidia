// Le guide : les questions posées pour remplir le dossier, dans l'ordre, et les cases qu'elles écrivent.
// Il n'a pas de données à lui : tout est lu et écrit dans la saisie, le formulaire reste la seule source.
import { ENTIERS, GARDE, GARDE_ALTERNEE, eur, lire, parametres, valider, vierge, type Saisie } from "./formulaire.ts";

export type Champ = { code: string; label: string; si?: (s: Saisie) => boolean };
export type Option = { id: string; label: string; note?: string; ecrit: Saisie };
export type Contexte = { revenus: number; couple: boolean };
export type Question = {
  id: string;
  nom: string; // sur le relevé
  titre: (c: Contexte) => string;
  aide?: string;
  ou?: string; // où trouver le chiffre
  si?: (s: Saisie, choix: Choix) => boolean;
  item?: string; // posée seulement si cette ligne de la liste est cochée
  options?: Option[];
  champs?: Champ[];
  curseur?: boolean;
  unite?: string;
};
export type Choix = Record<string, string>; // question → option choisie pendant cette visite

const nb = (s: Saisie, code: string) => lire(s[code]) || 0;
const couple = (s: Saisie) => s.situation === "M" || s.situation === "O";
const aCharge = (s: Saisie) => nb(s, "0CF") + nb(s, "0DJ") > 0;
const alternee = (s: Saisie) => nb(s, "0CH") > 0;
const RANGS = ["1er enfant", "2e enfant", "3e enfant"];

export const QUESTIONS: Question[] = [
  {
    id: "situation", nom: "Votre situation",
    titre: () => "Quelle est votre situation ?",
    aide: "Comptez deux ou trois minutes. Passez ce que vous ne savez pas : tout se modifie ensuite.",
    options: [
      { id: "seul", label: "Célibataire", ecrit: { situation: "C" } },
      { id: "marie", label: "Marié(e)", ecrit: { situation: "M" } },
      { id: "pacse", label: "Pacsé(e)", ecrit: { situation: "O" } },
      {
        id: "union", label: "En couple, sans mariage ni pacs", ecrit: { situation: "C", "0BT": false },
        note: "Pour les impôts, chacun fait sa propre déclaration. Ce dossier ne parle donc que de vous : votre salaire, vos enfants à charge, vos dépenses.",
      },
      { id: "divorce", label: "Divorcé(e) ou séparé(e)", ecrit: { situation: "D" } },
      { id: "veuf", label: "Veuf ou veuve", ecrit: { situation: "V" } },
    ],
  },
  {
    id: "salaire", nom: "Votre salaire", curseur: true,
    titre: (c) => `Combien avez-vous gagné en ${c.revenus} ?`,
    aide: "Une estimation suffit. Pas de salaire cette année ? Laissez vide.",
    ou: "Sur la fiche de paie de décembre, le cumul annuel « net imposable ». Sinon, celui d'un mois multiplié par douze.",
    champs: [{ code: "1AJ", label: "Salaire net imposable de l'année" }],
  },
  {
    id: "salaire2", nom: "Salaire de votre conjoint", curseur: true, si: couple,
    titre: () => "Et votre conjoint ou partenaire ?",
    aide: "Vous faites une déclaration commune : les deux salaires comptent ensemble.",
    ou: "Sur sa fiche de paie de décembre, le cumul annuel « net imposable ».",
    champs: [{ code: "1BJ", label: "Salaire net imposable de l'année" }],
  },
  {
    id: "enfants", nom: "Vos enfants", unite: "enfant",
    titre: () => "Avez-vous des enfants à charge ?",
    aide: "Votre enfant étudiant compte aussi : il peut être rattaché s'il a moins de 25 ans, ou moins de 21 ans sans études.",
    champs: [
      { code: "0CF", label: "Enfants mineurs" },
      { code: "0CH", label: "Enfants en garde alternée" },
      { code: "0DJ", label: "Enfants majeurs rattachés" },
    ],
  },
  {
    id: "isole", nom: "Parent isolé",
    si: (s, choix) => (s.situation === "C" || s.situation === "D") && choix.situation !== "union" && (aCharge(s) || alternee(s)),
    titre: () => "Élevez-vous vos enfants sans autre adulte à la maison ?",
    aide: "Séparé, divorcé ou jamais marié : si vous vivez seul avec eux, l'impôt baisse. En couple, même sans être marié, répondez non.",
    options: [
      { id: "oui", label: "Oui", ecrit: { "0BT": true } },
      { id: "non", label: "Non", ecrit: { "0BT": false } },
    ],
  },
  {
    id: "liste", nom: "Votre année",
    titre: (c) => `En ${c.revenus}, avez-vous…`,
    aide: "Cochez ce qui vous concerne, on ne vous demandera que le montant.",
  },
  {
    id: "retraite", nom: "Retraite et chômage", item: "touché une retraite ou le chômage",
    titre: () => "Retraite ou chômage : combien avez-vous touché ?",
    ou: "Sur l'attestation fiscale de votre caisse de retraite, ou dans votre espace France Travail.",
    champs: [
      { code: "1AS", label: "Votre retraite" },
      { code: "1AP", label: "Votre chômage" },
      { code: "1BS", label: "Retraite de votre conjoint", si: couple },
      { code: "1BP", label: "Chômage de votre conjoint", si: couple },
    ],
  },
  {
    id: "retraite2025", nom: "Impôt de l'an dernier",
    si: (s) => parametres(String(s.annee)).revenus === 2026 && nb(s, "1AS") + nb(s, "1BS") > 0,
    titre: () => "Étiez-vous déjà à la retraite en 2025, sans impôt à payer cette année-là ?",
    aide: "Si oui, vous gardez cette année l'abattement complet sur vos retraites. Sinon, il est limité à 1 000 € pour le foyer.",
    ou: "Sur votre avis d'impôt 2026 sur les revenus 2025 : l'impôt sur le revenu y est nul ou inférieur à 61 €.",
    options: [
      { id: "oui", label: "Oui", ecrit: { nonImposable2025: true } },
      { id: "non", label: "Non", ecrit: { nonImposable2025: false } },
    ],
  },
  {
    id: "loyers", nom: "Loyers reçus", item: "reçu des loyers",
    titre: () => "Combien de loyers avez-vous reçus ?",
    aide: "Un appartement que vous louez vide, par exemple : 30 % se retirent pour vos frais. Au-delà de 15 000 € de loyers, passez : cela se remplit dans le dossier.",
    ou: "Additionnez les loyers encaissés dans l'année, sans les charges.",
    champs: [{ code: "4BE", label: "Loyers bruts" }],
  },
  {
    id: "placements", nom: "Placements", item: "touché des dividendes ou des intérêts",
    titre: () => "Combien vos placements vous ont-ils rapporté ?",
    aide: "Ne comptez pas le livret A, le LDDS ni le LEP : ils ne sont pas imposés.",
    ou: "Sur l'imprimé fiscal unique (IFU) que votre banque envoie en début d'année.",
    champs: [{ code: "2DC", label: "Dividendes" }, { code: "2TR", label: "Intérêts" }],
  },
  {
    id: "dons", nom: "Vos dons", item: "donné à une association",
    titre: () => "Combien avez-vous donné ?",
    aide: "Pour 100 € donnés, votre impôt baisse de 66 € à 75 €.",
    ou: "Sur les reçus fiscaux envoyés par les associations.",
    champs: [
      { code: "7UD", label: "Aide aux personnes en difficulté (Restos du cœur, Secours populaire…)" },
      { code: "7UF", label: "Autres associations d'intérêt général" },
    ],
  },
  {
    id: "domicile", nom: "Aide à domicile", item: "payé un ménage, du jardinage ou des cours à la maison",
    titre: () => "Combien vous a coûté cette aide à domicile ?",
    aide: "Une femme de ménage, un jardinier, une baby-sitter, un professeur particulier ? La moitié vous revient.",
    ou: "Sur l'attestation fiscale du Cesu, de l'Urssaf ou de votre prestataire.",
    champs: [{ code: "7DB", label: "Sommes versées dans l'année" }],
  },
  {
    id: "garde", nom: "Garde d'enfants", item: "fait garder un enfant de moins de 6 ans", si: (s) => nb(s, "0CF") > 0 || alternee(s),
    titre: () => "Combien avez-vous payé pour la garde ?",
    aide: "Crèche, nounou ou garderie, une fois les aides de la CAF retirées. La moitié vous revient, jusqu'à un plafond.",
    ou: "Sur l'attestation de la crèche ou de Pajemploi.",
    champs: [
      ...GARDE.map((code, i) => ({ code, label: RANGS[i], si: (s: Saisie) => nb(s, "0CF") > i })),
      ...GARDE_ALTERNEE.map((code, i) => ({ code, label: `${RANGS[i]} en garde alternée`, si: (s: Saisie) => nb(s, "0CH") > i })),
    ],
  },
  {
    id: "etudes", nom: "Scolarité", item: "eu un enfant au collège, au lycée ou en études supérieures", unite: "enfant",
    si: (s) => parametres(String(s.annee)).reductions.scolarite.college > 0 && (aCharge(s) || alternee(s)),
    titre: () => "Où en sont vos enfants ?",
    aide: "Chaque enfant scolarisé donne une réduction, sans justificatif à envoyer.",
    champs: [
      { code: "7EA", label: "Au collège", si: aCharge },
      { code: "7EC", label: "Au lycée", si: aCharge },
      { code: "7EF", label: "En études supérieures", si: aCharge },
      { code: "7EB", label: "Au collège, en garde alternée", si: alternee },
      { code: "7ED", label: "Au lycée, en garde alternée", si: alternee },
      { code: "7EG", label: "En études supérieures, en garde alternée", si: alternee },
    ],
  },
  {
    id: "per", nom: "Épargne retraite", item: "versé sur un plan d'épargne retraite (PER)",
    titre: () => "Combien avez-vous versé sur votre PER ?",
    aide: "Ces versements se retirent de vos revenus. Il me faut aussi votre plafond : sans lui, rien n'est déduit.",
    ou: "Les versements sont sur l'attestation de votre assureur ou de votre banque. Le plafond est sur votre dernier avis d'impôt, à la rubrique « Plafond épargne retraite ».",
    champs: [
      { code: "6NS", label: "Vos versements" },
      { code: "6PS", label: "Votre plafond de déduction" },
      { code: "6NT", label: "Versements de votre conjoint", si: couple },
      { code: "6PT", label: "Plafond de votre conjoint", si: couple },
    ],
  },
  {
    id: "pension", nom: "Pension versée", item: "versé une pension alimentaire",
    titre: () => "Combien de pension alimentaire avez-vous versé ?",
    aide: "Pour vos enfants après une séparation, ou pour un parent dans le besoin. Un enfant en garde alternée ou rattaché à votre foyer ne compte pas.",
    ou: "Additionnez vos virements de l'année.",
    champs: [
      { code: "6EL", label: "À un enfant majeur" },
      { code: "6GU", label: "Pour un enfant mineur, un ex-conjoint ou un parent" },
    ],
  },
  {
    id: "syndicat", nom: "Cotisation syndicale", item: "cotisé à un syndicat",
    titre: () => "Combien avez-vous cotisé à un syndicat ?",
    aide: "66 % vous reviennent, dans la limite de 1 % de votre salaire.",
    ou: "Sur le reçu fiscal de votre syndicat.",
    champs: [{ code: "7AC", label: "Votre cotisation" }, { code: "7AE", label: "Cotisation de votre conjoint", si: couple }],
  },
  {
    id: "preleve", nom: "Déjà prélevé",
    titre: () => "Combien vous a-t-on déjà prélevé ?",
    aide: "C'est l'impôt déjà pris sur votre salaire. Avec lui, vous saurez ce qu'il reste à payer, ou ce qu'on vous rend.",
    ou: "Sur la fiche de paie de décembre, le cumul annuel « impôt sur le revenu prélevé à la source ». En couple, additionnez les deux.",
    champs: [{ code: "8HV", label: "Prélèvement à la source de l'année" }],
  },
];

export const codesDe = (q: Question) => [
  ...new Set([...(q.options ?? []).flatMap((o) => Object.keys(o.ecrit)), ...(q.champs ?? []).map((c) => c.code)]),
];
const CODES = QUESTIONS.flatMap(codesDe);
const DEFAUT = vierge();

export const vider = (s: Saisie, q: Question): Saisie => ({ ...s, ...Object.fromEntries(codesDe(q).map((c) => [c, DEFAUT[c]])) });

export const remplie = (s: Saisie, q: Question) =>
  codesDe(q).some((c) => (typeof DEFAUT[c] === "boolean" ? s[c] === true : c === "situation" ? s[c] !== DEFAUT[c] : nb(s, c) > 0));

// Les lignes de la liste à cocher, puis les questions à poser, selon ce qui a déjà été répondu
export const lignesListe = (s: Saisie, choix: Choix = {}) => QUESTIONS.filter((q) => q.item && (!q.si || q.si(s, choix)));
export const parcours = (s: Saisie, coches: string[], choix: Choix = {}) =>
  QUESTIONS.filter((q) => (!q.si || q.si(s, choix)) && (!q.item || coches.includes(q.id)));

// Part du chemin parcourue, de 0 à 1. Les étapes ont un poids fixe : cocher des lignes de la liste ajoute des questions
// sans jamais faire reculer la progression.
export function avancee(questions: Question[], id: string): number {
  const liste = questions.findIndex((q) => q.id === "liste");
  const rang = questions.findIndex((q) => q.id === id);
  if (rang < 0) return 1;
  if (rang <= liste) return 0.4 * (rang / liste);
  return 0.4 + 0.5 * ((rang - liste) / (questions.length - 1 - liste));
}

// Corriger une réponse peut en rendre une autre impossible (garde de deux enfants, puis un seul à charge) :
// la question concernée est vidée, sinon son erreur, hors de vue, bloquerait le calcul.
export function accorder(s: Saisie, actuelle: Question): Saisie {
  const { erreurs } = valider(s);
  return QUESTIONS.filter((q) => q !== actuelle && codesDe(q).some((c) => erreurs[c])).reduce(vider, s);
}

// Ce que chaque réponse ajoute ou retire à l'impôt, dans l'ordre des questions. Les écarts partent du dossier sans
// les réponses du guide et s'additionnent jusqu'à l'impôt affiché ; null quand le calcul est impossible.
export function effets(s: Saisie, questions: Question[]): (number | null)[] {
  const impot = (x: Saisie) => valider(x).resultat?.impotNet ?? null;
  let cumul: Saisie = { ...s, ...Object.fromEntries(CODES.map((c) => [c, DEFAUT[c]])) };
  let avant = impot(cumul);
  return questions.map((q) => {
    cumul = { ...cumul, ...Object.fromEntries(codesDe(q).map((c) => [c, s[c]])) };
    const apres = impot(cumul);
    const ecart = avant === null || apres === null ? null : Math.round(apres) - Math.round(avant);
    avant = apres;
    return ecart;
  });
}

// La réponse en quelques mots, pour le relevé
export function reponse(s: Saisie, q: Question, choix: Choix = {}): string {
  const option = q.options?.find((o) => o.id === choix[q.id]) ?? q.options?.find((o) => Object.entries(o.ecrit).every(([c, v]) => s[c] === v));
  if (option) return option.label;
  const champs = (q.champs ?? []).filter((c) => !c.si || c.si(s));
  // Le plafond du PER n'est pas une dépense : il ne s'ajoute pas aux versements
  const total = champs.filter((c) => !c.code.startsWith("6P")).reduce((t, c) => t + nb(s, c.code), 0);
  return champs.every((c) => ENTIERS.includes(c.code)) ? `${total} ${q.unite}${total > 1 ? "s" : ""}` : eur(total);
}
