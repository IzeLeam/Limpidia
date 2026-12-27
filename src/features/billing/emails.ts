import nodemailer from "nodemailer";
import { termsOfSale } from "./terms-of-sale";
import { type Email, renderHtml, renderText } from "@/lib/email/template";
import { WITHDRAWAL_DAYS } from "@/config/limits";
import { seller } from "@/config/seller";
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
const sender = env.MAIL_FROM || env.SMTP_USER || "";
const appName = siteConfig.name;
// Le nom du site plutôt que « noreply » dans la boîte de réception
const from = sender.includes("<") ? sender : { name: appName, address: sender };
const site = env.BETTER_AUTH_URL ?? "";
// L'adresse en clair : « répondez à cet e-mail » contredit un expéditeur noreply
const question = seller.contact ? [`Une question ? Écrivez à ${seller.contact}.`] : [];

// Tous les e-mails aux clients partent d'ici, sans attendre : le temps de réponse ne doit pas révéler si un compte
// existe (Better Auth). Un échec est noté dans le journal. vente : adresse du vendeur et copie à CONTACT_MAIL_TO.
function write(to: string, subject: string, email: Email, vente = false) {
  if (!transporter) return;
  const pied = {
    name: appName,
    url: site,
    identity: seller.legalName && `${appName} est édité par ${[seller.legalName, vente && seller.address].filter(Boolean).join(", ")}.`,
    links: [...(vente ? [["Conditions de vente", "/conditions-de-vente"]] : []), ["Confidentialité", "/confidentialite"], ["Mentions légales", "/mentions-legales"]] as [string, string][],
  };
  transporter.sendMail({
    from, to, subject,
    bcc: vente ? feedbackRecipient : undefined,
    replyTo: seller.contact || undefined,
    headers: { "Auto-Submitted": "auto-generated" }, // pas de réponse d'absence en retour
    text: renderText(email, pied),
    html: renderHtml(email, pied),
  }).catch((e) => console.error(`[mail] « ${subject} » non envoyé`, e));
}

// Avis des membres : actifs quand SMTP et l'adresse de réception sont renseignés. Texte brut, on répond directement au membre.
const feedbackRecipient = env.CONTACT_MAIL_TO;
export const feedbackEnabled = mailEnabled && !!feedbackRecipient;

export async function sendFeedback(member: string, message: string) {
  if (!transporter || !feedbackRecipient) throw new Error("Avis non configurés");
  await transporter.sendMail({ from, to: feedbackRecipient, replyTo: { name: "", address: member }, subject: `Avis d'un membre · ${appName}`, text: `${message}\n\n${member}` });
}

const date = (d: Date) => d.toLocaleDateString("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" });
const heure = (d: Date) => d.toLocaleTimeString("fr-FR", { timeStyle: "short", timeZone: "Europe/Paris" });

// Achat et rétractation : la loi demande une confirmation que le client garde, avec le contrat dedans.
export function sendPurchaseConfirmation(to: string, a: { season: string; paymentId: string | null; createdAt: Date }, price: string, earlyPrice: boolean) {
  write(to, `Confirmation de votre achat ${appName}`, {
    preview: `Formule Plus, saison ${a.season} : ${price} payés le ${date(a.createdAt)}.`,
    title: "Merci pour votre achat",
    body: [
      `La formule Plus est ouverte sur votre compte jusqu’au 31 décembre ${a.season} inclus.`,
      {
        rows: [["Date", `${date(a.createdAt)} à ${heure(a.createdAt)}`], ["Référence", a.paymentId ?? ""], [`Formule Plus, saison ${a.season}`, price]],
        total: ["Total payé", price],
      },
      `${siteConfig.vat && `${siteConfig.vat}. `}Paiement unique : rien ne sera prélevé ensuite.`,
      { button: "Ouvrir mes comparaisons", url: `${site}/comparaisons` },
      `Vous changez d’avis ? Vous pouvez renoncer à cet achat pendant ${WITHDRAWAL_DAYS} jours, sans donner de raison. Vous êtes remboursé en totalité.`,
      { link: "Renoncer à mon achat", url: `${site}/retractation` },
      ...question,
    ],
    reason: `Vous recevez cet e-mail parce que vous avez acheté la formule Plus sur ${appName}. Gardez-le : il contient votre contrat.`,
    conditions: termsOfSale(a.season, earlyPrice),
  }, true);
}

// aRembourser : l'identifiant Stripe quand le remboursement automatique a échoué
export function sendWithdrawalReceipt(to: string, a: { season: string; paymentId: string | null; createdAt: Date }, requestedOn: Date, refundPending: string | null) {
  write(to, `Votre rétractation ${appName} est enregistrée`, {
    preview: `Demande reçue le ${date(requestedOn)} à ${heure(requestedOn)}. Vous êtes remboursé en totalité.`,
    title: "Votre rétractation est enregistrée",
    body: [
      "Nous avons bien reçu votre demande. Gardez cet e-mail : il en est la preuve.",
      {
        rows: [
          ["Demande reçue le", `${date(requestedOn)} à ${heure(requestedOn)} (heure de Paris)`],
          ["Votre demande", "Renoncer au contrat ci-dessous"],
          ["Contrat", `Formule Plus, saison ${a.season}`],
          ["Acheté le", date(a.createdAt)],
          ["Référence", a.paymentId ?? ""],
        ],
        total: ["Remboursement", "Intégral"],
      },
      refundPending
        ? "Le remboursement arrivera sur le moyen de paiement utilisé, sous 14 jours au plus."
        : "Le remboursement est lancé. Il arrive sur le moyen de paiement utilisé, le plus souvent en quelques jours, et sous 14 jours au plus.",
      "La formule Plus est fermée. Votre dossier et vos comparaisons restent dans votre compte.",
      ...question,
    ],
    reason: `Vous recevez cet e-mail parce que vous avez renoncé à un achat sur ${appName}.`,
  }, true);
  if (refundPending && transporter && feedbackRecipient) {
    transporter.sendMail({ from, to: feedbackRecipient, subject: `À rembourser dans Stripe · ${appName}`, text: `Le remboursement automatique a échoué. À faire à la main : ${refundPending}` })
      .catch((e) => console.error("[mail] alerte de remboursement non envoyée", e));
  }
}

export const VERIFICATION_CODE_MINUTES = 10;

export function sendVerificationCode(to: string, code: string) {
  write(to, `${code} est votre code ${appName}`, {
    preview: `Il est valable ${VERIFICATION_CODE_MINUTES} minutes.`,
    title: "Confirmez votre adresse",
    body: [
      `Saisissez ce code sur ${appName} pour terminer la création de votre compte :`,
      { code },
      `Il est valable ${VERIFICATION_CODE_MINUTES} minutes. Ne le communiquez à personne : nous ne vous le demanderons jamais.`,
    ],
    reason: `Vous recevez cet e-mail parce que votre adresse a été utilisée pour ouvrir un compte ${appName}. Si ce n’est pas vous, ignorez-le : sans ce code, le compte reste inactif.`,
  });
}

export function sendResetPasswordEmail(to: string, url: string) {
  write(to, `Changez votre mot de passe ${appName}`, {
    preview: "Le lien est valable une heure.",
    title: "Choisissez un nouveau mot de passe",
    body: [
      `Vous avez demandé à changer le mot de passe de votre compte ${appName}. Ce lien est valable une heure :`,
      { button: "Choisir un mot de passe", url },
      "Préparez votre kit de secours : il faudra le saisir pour rouvrir votre dossier chiffré.",
      `Si le bouton ne fonctionne pas, copiez cette adresse dans votre navigateur : ${url}`,
    ],
    reason: "Vous recevez cet e-mail parce qu’un changement de mot de passe a été demandé pour cette adresse. Si ce n’est pas vous, ignorez-le : votre mot de passe actuel ne change pas.",
  });
}
