// Conditions de vente : affichées sur le site et recopiées dans l'e-mail d'achat, car un lien vers une page qui peut
// changer ne suffit pas comme preuve (art. L221-13 du code de la consommation).
// La garantie et le formulaire reprennent les modèles officiels (annexes des art. D211-2 et R221-1) : ne pas les reformuler.
import type { Section } from "@/lib/courriel";
import { PLACES_SOUTIEN, RETRACTATION_JOURS } from "@/lib/limites";
import { vendeur } from "@/lib/vendeur";
import { siteConfig } from "@/site.config";

const { nom, contact, adresse, telephone, mediateur } = vendeur;
const { name, tva, mediateurSite } = siteConfig;
const courriel = contact && `[${contact}](mailto:${contact})`;
const duree = "la durée de l’accès prévue au contrat";

export const conditionsDeVente = (saison: string, prixSoutien: boolean): Section[] => [
  {
    titre: "Vendeur",
    textes: [
      `${nom ? `${name} est vendu par ${[nom, adresse].filter(Boolean).join(", ")}.` : "Aucune vente n’est ouverte pour l’instant."}${courriel && ` Contact : ${[courriel, telephone].filter(Boolean).join(", ")}.`}`,
    ],
  },
  {
    titre: "Ce que vous achetez",
    textes: [
      `La formule Plus : l’accès, pour la saison ${saison}, aux comparaisons et à la liste des cases à reporter sur la déclaration en ligne.`,
      "Le dossier et son calcul sont gratuits, avec ou sans achat. Il suffit d’un navigateur à jour et d’une connexion à internet.",
    ],
  },
  {
    id: "saison",
    titre: `La saison ${saison}`,
    textes: [
      `La saison ${saison} va du 1er janvier au 31 décembre ${saison} inclus. Elle porte sur la déclaration faite en ${saison}, celle des revenus de ${+saison - 1}, et couvre toute la campagne : la déclaration au printemps, l’avis d’impôt en été, puis la correction en ligne sur impots.gouv.fr. L’administration fixe ces dates chaque année ; en 2026, la correction en ligne a fermé le 30 novembre.`,
      `Votre accès s’ouvre dès le paiement, même avant le 1er janvier, et dure jusqu’au 31 décembre ${saison} inclus.`,
      `Ensuite, les comparaisons déjà créées restent lisibles, mais vous ne pouvez plus en créer et la liste des cases se referme. Une erreur peut encore être signalée à l’administration par une réclamation, en principe jusqu’au 31 décembre ${+saison + 2} : Plus ne couvre pas cette période.`,
    ],
  },
  {
    titre: "Prix et paiement",
    textes: [
      `Le prix est affiché en euros, toutes taxes comprises, avant le paiement${tva && ` (${tva})`}. Il est réglé en une fois. Ce n’est pas un abonnement : rien n’est renouvelé ni prélevé ensuite. Le paiement passe par Stripe ; ${name} ne voit ni ne garde votre numéro de carte.`,
      "En payant, vous demandez que l’accès s’ouvre dès la confirmation du paiement, sans attendre la fin du délai de rétractation. Vous gardez ce droit en entier.",
      ...(prixSoutien ? [`Le prix de lancement est réservé aux ${PLACES_SOUTIEN} premiers achats de la saison ${saison}. Il ne s’applique pas aux saisons suivantes.`] : []),
    ],
  },
  {
    titre: "Rétractation",
    textes: [
      `Vous pouvez changer d’avis pendant ${RETRACTATION_JOURS} jours après l’achat, sans donner de raison, même si vous avez utilisé le service. Ouvrez [Renoncer au contrat ici](/retractation), aussi accessible depuis votre compte, et confirmez : un e-mail en garde la preuve.${courriel && ` Vous pouvez aussi écrire à ${courriel}, avec le formulaire ci-dessous ou vos propres mots.`} Vous êtes remboursé en totalité, sur le même moyen de paiement, sous 14 jours au plus, et l’accès se referme.`,
    ],
  },
  {
    titre: "Garantie légale de conformité",
    textes: [
      `Le consommateur a droit à la mise en œuvre de la garantie légale de conformité en cas d’apparition d’un défaut de conformité durant ${duree} à compter de la fourniture du service numérique. Durant ce délai, le consommateur n’est tenu d’établir que l’existence du défaut de conformité et non la date d’apparition de celui-ci.`,
      `La garantie légale de conformité emporte obligation de fournir toutes les mises à jour nécessaires au maintien de la conformité du service numérique durant ${duree}.`,
      "La garantie légale de conformité donne au consommateur droit à la mise en conformité du service numérique sans retard injustifié suivant sa demande, sans frais et sans inconvénient majeur pour lui.",
      "Le consommateur peut obtenir une réduction du prix en conservant le service numérique, ou il peut mettre fin au contrat en se faisant rembourser intégralement contre renoncement au service numérique, si : 1° le professionnel refuse de mettre le service numérique en conformité ; 2° la mise en conformité du service numérique est retardée de manière injustifiée ; 3° la mise en conformité du service numérique ne peut intervenir sans frais imposés au consommateur ; 4° la mise en conformité du service numérique occasionne un inconvénient majeur pour le consommateur ; 5° la non-conformité du service numérique persiste en dépit de la tentative de mise en conformité du professionnel restée infructueuse.",
      "Le consommateur a également droit à une réduction du prix ou à la résolution du contrat lorsque le défaut de conformité est si grave qu’il justifie que la réduction du prix ou la résolution du contrat soit immédiate. Le consommateur n’est alors pas tenu de demander la mise en conformité du service numérique au préalable. Dans les cas où le défaut de conformité est mineur, le consommateur n’a droit à l’annulation du contrat que si le contrat ne prévoit pas le paiement d’un prix.",
      "Toute période d’indisponibilité du service numérique en vue de sa remise en conformité suspend la garantie qui restait à courir jusqu’à la fourniture du service numérique de nouveau conforme.",
      "Les droits mentionnés ci-dessus résultent de l’application des articles L. 224-25-1 à L. 224-25-31 du code de la consommation. Le professionnel qui fait obstacle de mauvaise foi à la mise en œuvre de la garantie légale de conformité encourt une amende civile d’un montant maximal de 300 000 euros, qui peut être porté jusqu’à 10 % du chiffre d’affaires moyen annuel.",
      "Le consommateur bénéficie également de la garantie légale des vices cachés en application des articles 1641 à 1649 du code civil, pendant une durée de deux ans à compter de la découverte du défaut. Cette garantie donne droit à une réduction de prix si le service numérique est conservé ou à un remboursement intégral contre renonciation au service numérique.",
    ],
  },
  {
    titre: "Valeur des calculs",
    textes: [
      `${name} estime votre impôt à partir de vos réponses et des textes officiels. Le résultat n’est ni un avis d’impôt, ni un conseil fiscal personnalisé. Seule l’administration fixe le montant dû.`,
      `La page [Comment on calcule](/comment-on-calcule) présente les règles suivies, leurs sources, les montants encore à confirmer et les situations non couvertes. Lisez-la avant d’acheter, surtout si vous êtes indépendant, si vous louez en meublé ou si vous avez de très hauts revenus.`,
      "Le simulateur de l’administration peut afficher un autre montant, notamment quand il n’applique pas encore les règles de l’année.",
      `Vous restez responsable de votre déclaration : relisez chaque case avant de la signer.${courriel && ` Si un calcul vous semble faux, écrivez à ${courriel} : nous le vérifions et corrigeons toute erreur confirmée.`} Ces précisions ne réduisent aucun de vos droits, dont la garantie légale de conformité ci-dessus.`,
    ],
  },
  {
    titre: "Litige",
    textes: [
      `Ces conditions suivent le droit français.${courriel && ` Écrivez d’abord à ${courriel}.`}${mediateur && ` Sans solution, vous pouvez saisir gratuitement le médiateur de la consommation : ${mediateur}, [${mediateurSite}](${mediateurSite}).`}`,
    ],
  },
  ...(nom ? [{
    titre: "Modèle de formulaire de rétractation",
    textes: [
      "À compléter et à renvoyer seulement si vous souhaitez vous rétracter du contrat sans passer par le site.",
      `À l’attention de ${[nom, adresse, contact].filter(Boolean).join(", ")} :`,
      "Je/nous (*) vous notifie/notifions (*) par la présente ma/notre (*) rétractation du contrat portant sur la prestation de services ci-dessous :",
      "Commandé le (*)/reçu le (*) :",
      "Nom du (des) consommateur(s) :",
      "Adresse du (des) consommateur(s) :",
      "Signature du (des) consommateur(s) (uniquement en cas de notification du présent formulaire sur papier) :",
      "Date :",
      "(*) Rayez la mention inutile.",
    ],
  }] : []),
];
