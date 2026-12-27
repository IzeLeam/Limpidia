import nodemailer from "nodemailer";
import { conditionsDeVente } from "./terms-of-sale";
import { type Courriel, enHtml, enTexte } from "@/lib/email/template";
import { RETRACTATION_JOURS } from "@/config/limits";
import { vendeur } from "@/config/seller";
import { siteConfig } from "@/config/site";

const env = process.env;

// Email features (verification, password reset) are enabled only when SMTP is configured.
export const mailEnabled = !!(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);

const port = Number(env.SMTP_PORT || 465);

const transporter = mailEnabled
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port,
      secure: port === 465, // 465 = implicit TLS, 587 = STARTTLS
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    })
  : null;

// OVH (and most providers) reject a From that isn't the authenticated mailbox or one of its aliases.
const expediteur = env.MAIL_FROM || env.SMTP_USER || "";
const appName = siteConfig.name;
// Le nom du site plutôt que « noreply » dans la boîte de réception
const from = expediteur.includes("<") ? expediteur : { name: appName, address: expediteur };
const site = env.BETTER_AUTH_URL ?? "";
// L'adresse en clair : « répondez à cet e-mail » contredit un expéditeur noreply
const question = vendeur.contact ? [`Une question ? Écrivez à ${vendeur.contact}.`] : [];

// Tous les e-mails aux clients partent d'ici, sans attendre : le temps de réponse ne doit pas révéler si un compte
// existe (Better Auth). Un échec est noté dans le journal. vente : adresse du vendeur et copie à CONTACT_MAIL_TO.
function ecrire(to: string, subject: string, courriel: Courriel, vente = false) {
  if (!transporter) return;
  const pied = {
    nom: appName,
    url: site,
    identite: vendeur.nom && `${appName} est édité par ${[vendeur.nom, vente && vendeur.adresse].filter(Boolean).join(", ")}.`,
    liens: [...(vente ? [["Conditions de vente", "/conditions-de-vente"]] : []), ["Confidentialité", "/confidentialite"], ["Mentions légales", "/mentions-legales"]] as [string, string][],
  };
  transporter.sendMail({
    from, to, subject,
    bcc: vente ? avisVers : undefined,
    replyTo: vendeur.contact || undefined,
    headers: { "Auto-Submitted": "auto-generated" }, // pas de réponse d'absence en retour
    text: enTexte(courriel, pied),
    html: enHtml(courriel, pied),
  }).catch((e) => console.error(`[mail] « ${subject} » non envoyé`, e));
}

// Avis des membres : actifs quand SMTP et l'adresse de réception sont renseignés. Texte brut, on répond directement au membre.
const avisVers = env.CONTACT_MAIL_TO;
export const avisActifs = mailEnabled && !!avisVers;

export async function envoyerAvis(membre: string, message: string) {
  if (!transporter || !avisVers) throw new Error("Avis non configurés");
  await transporter.sendMail({ from, to: avisVers, replyTo: { name: "", address: membre }, subject: `Avis d'un membre · ${appName}`, text: `${message}\n\n${membre}` });
}

const date = (d: Date) => d.toLocaleDateString("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" });
const heure = (d: Date) => d.toLocaleTimeString("fr-FR", { timeStyle: "short", timeZone: "Europe/Paris" });

// Achat et rétractation : la loi demande une confirmation que le client garde, avec le contrat dedans.
export function confirmerAchat(to: string, a: { saison: string; paiement: string | null; createdAt: Date }, prix: string, prixSoutien: boolean) {
  ecrire(to, `Confirmation de votre achat ${appName}`, {
    apercu: `Formule Plus, saison ${a.saison} : ${prix} payés le ${date(a.createdAt)}.`,
    titre: "Merci pour votre achat",
    corps: [
      `La formule Plus est ouverte sur votre compte jusqu’au 31 décembre ${a.saison} inclus.`,
      {
        lignes: [["Date", `${date(a.createdAt)} à ${heure(a.createdAt)}`], ["Référence", a.paiement ?? ""], [`Formule Plus, saison ${a.saison}`, prix]],
        total: ["Total payé", prix],
      },
      `${siteConfig.tva && `${siteConfig.tva}. `}Paiement unique : rien ne sera prélevé ensuite.`,
      { bouton: "Ouvrir mes comparaisons", url: `${site}/comparaisons` },
      `Vous changez d’avis ? Vous pouvez renoncer à cet achat pendant ${RETRACTATION_JOURS} jours, sans donner de raison. Vous êtes remboursé en totalité.`,
      { lien: "Renoncer à mon achat", url: `${site}/retractation` },
      ...question,
    ],
    raison: `Vous recevez cet e-mail parce que vous avez acheté la formule Plus sur ${appName}. Gardez-le : il contient votre contrat.`,
    conditions: conditionsDeVente(a.saison, prixSoutien),
  }, true);
}

// aRembourser : l'identifiant Stripe quand le remboursement automatique a échoué
export function accuserRetractation(to: string, a: { saison: string; paiement: string | null; createdAt: Date }, demande: Date, aRembourser: string | null) {
  ecrire(to, `Votre rétractation ${appName} est enregistrée`, {
    apercu: `Demande reçue le ${date(demande)} à ${heure(demande)}. Vous êtes remboursé en totalité.`,
    titre: "Votre rétractation est enregistrée",
    corps: [
      "Nous avons bien reçu votre demande. Gardez cet e-mail : il en est la preuve.",
      {
        lignes: [
          ["Demande reçue le", `${date(demande)} à ${heure(demande)} (heure de Paris)`],
          ["Votre demande", "Renoncer au contrat ci-dessous"],
          ["Contrat", `Formule Plus, saison ${a.saison}`],
          ["Acheté le", date(a.createdAt)],
          ["Référence", a.paiement ?? ""],
        ],
        total: ["Remboursement", "Intégral"],
      },
      aRembourser
        ? "Le remboursement arrivera sur le moyen de paiement utilisé, sous 14 jours au plus."
        : "Le remboursement est lancé. Il arrive sur le moyen de paiement utilisé, le plus souvent en quelques jours, et sous 14 jours au plus.",
      "La formule Plus est fermée. Votre dossier et vos comparaisons restent dans votre compte.",
      ...question,
    ],
    raison: `Vous recevez cet e-mail parce que vous avez renoncé à un achat sur ${appName}.`,
  }, true);
  if (aRembourser && transporter && avisVers) {
    transporter.sendMail({ from, to: avisVers, subject: `À rembourser dans Stripe · ${appName}`, text: `Le remboursement automatique a échoué. À faire à la main : ${aRembourser}` })
      .catch((e) => console.error("[mail] alerte de remboursement non envoyée", e));
  }
}

export const VERIFICATION_CODE_MINUTES = 10;

export function sendVerificationCode(to: string, code: string) {
  ecrire(to, `${code} est votre code ${appName}`, {
    apercu: `Il est valable ${VERIFICATION_CODE_MINUTES} minutes.`,
    titre: "Confirmez votre adresse",
    corps: [
      `Saisissez ce code sur ${appName} pour terminer la création de votre compte :`,
      { code },
      `Il est valable ${VERIFICATION_CODE_MINUTES} minutes. Ne le communiquez à personne : nous ne vous le demanderons jamais.`,
    ],
    raison: `Vous recevez cet e-mail parce que votre adresse a été utilisée pour ouvrir un compte ${appName}. Si ce n’est pas vous, ignorez-le : sans ce code, le compte reste inactif.`,
  });
}

export function sendResetPasswordEmail(to: string, url: string) {
  ecrire(to, `Changez votre mot de passe ${appName}`, {
    apercu: "Le lien est valable une heure.",
    titre: "Choisissez un nouveau mot de passe",
    corps: [
      `Vous avez demandé à changer le mot de passe de votre compte ${appName}. Ce lien est valable une heure :`,
      { bouton: "Choisir un mot de passe", url },
      "Préparez votre kit de secours : il faudra le saisir pour rouvrir votre dossier chiffré.",
      `Si le bouton ne fonctionne pas, copiez cette adresse dans votre navigateur : ${url}`,
    ],
    raison: "Vous recevez cet e-mail parce qu’un changement de mot de passe a été demandé pour cette adresse. Si ce n’est pas vous, ignorez-le : votre mot de passe actuel ne change pas.",
  });
}
