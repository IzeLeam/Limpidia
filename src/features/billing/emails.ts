import { WITHDRAWAL_DAYS } from "@/config/limits";
import { seller } from "@/config/seller";
import { siteConfig } from "@/config/site";
import { ownerAddress, sendCustomerEmail, sendMail, siteUrl } from "@/lib/email/mailer";
import { formatDate, formatTime } from "@/lib/format";

import { termsOfSale } from "./terms-of-sale";

type Purchase = { season: string; paymentId: string | null; createdAt: Date };

const { name } = siteConfig;
// The address in full: "reply to this email" would contradict a noreply sender
const contactLine = seller.contact ? [`Une question ? Écrivez à ${seller.contact}.`] : [];

// The law asks for a confirmation the customer can keep, with the contract inside.
export function sendPurchaseConfirmation(
  to: string,
  { season, paymentId, createdAt }: Purchase,
  price: string,
  atLaunchPrice: boolean,
) {
  sendCustomerEmail(
    to,
    `Confirmation de votre achat ${name}`,
    {
      preview: `Formule Plus, saison ${season} : ${price} payés le ${formatDate(createdAt)}.`,
      title: "Merci pour votre achat",
      body: [
        `La formule Plus est ouverte sur votre compte jusqu’au 31 décembre ${season} inclus.`,
        {
          rows: [
            ["Date", `${formatDate(createdAt)} à ${formatTime(createdAt)}`],
            ["Référence", paymentId ?? ""],
            [`Formule Plus, saison ${season}`, price],
          ],
          total: ["Total payé", price],
        },
        `${siteConfig.vat && `${siteConfig.vat}. `}Paiement unique : rien ne sera prélevé ensuite.`,
        { button: "Ouvrir mes comparaisons", url: `${siteUrl}/comparaisons` },
        `Vous changez d’avis ? Vous pouvez renoncer à cet achat pendant ${WITHDRAWAL_DAYS} jours, sans donner de raison. Vous êtes remboursé en totalité.`,
        { link: "Renoncer à mon achat", url: `${siteUrl}/retractation` },
        ...contactLine,
      ],
      reason: `Vous recevez cet e-mail parce que vous avez acheté la formule Plus sur ${name}. Gardez-le : il contient votre contrat.`,
      conditions: termsOfSale(season, atLaunchPrice),
    },
    { isSale: true },
  );
}

/** Given by a 100% promotion code: nothing was paid, so no contract and nothing to withdraw from. */
export function sendFreeAccessConfirmation(to: string, season: string) {
  sendCustomerEmail(to, `Votre accès Plus est ouvert · ${name}`, {
    preview: `La formule Plus vous est offerte pour la saison ${season}.`,
    title: "La formule Plus vous est offerte",
    body: [
      `Votre code a bien été pris en compte. La formule Plus est ouverte sur votre compte jusqu’au 31 décembre ${season} inclus.`,
      "Vous n’avez rien payé, et rien ne sera prélevé ensuite.",
      { button: "Ouvrir mes comparaisons", url: `${siteUrl}/comparaisons` },
      ...contactLine,
    ],
    reason: `Vous recevez cet e-mail parce que vous avez utilisé un code promotionnel sur ${name}.`,
  });
}

/** `failedRefund`: the Stripe payment to refund by hand when the automatic refund failed. */
export function sendWithdrawalReceipt(
  to: string,
  { season, paymentId, createdAt }: Purchase,
  requestedOn: Date,
  failedRefund: string | null,
) {
  const requested = `${formatDate(requestedOn)} à ${formatTime(requestedOn)}`;
  sendCustomerEmail(
    to,
    `Votre rétractation ${name} est enregistrée`,
    {
      preview: `Demande reçue le ${requested}. Vous êtes remboursé en totalité.`,
      title: "Votre rétractation est enregistrée",
      body: [
        "Nous avons bien reçu votre demande. Gardez cet e-mail : il en est la preuve.",
        {
          rows: [
            ["Demande reçue le", `${requested} (heure de Paris)`],
            ["Votre demande", "Renoncer au contrat ci-dessous"],
            ["Contrat", `Formule Plus, saison ${season}`],
            ["Acheté le", formatDate(createdAt)],
            ["Référence", paymentId ?? ""],
          ],
          total: ["Remboursement", "Intégral"],
        },
        failedRefund
          ? "Le remboursement arrivera sur le moyen de paiement utilisé, sous 14 jours au plus."
          : "Le remboursement est lancé. Il arrive sur le moyen de paiement utilisé, le plus souvent en quelques jours, et sous 14 jours au plus.",
        "La formule Plus est fermée. Votre dossier et vos comparaisons restent dans votre compte.",
        ...contactLine,
      ],
      reason: `Vous recevez cet e-mail parce que vous avez renoncé à un achat sur ${name}.`,
    },
    { isSale: true },
  );
  if (failedRefund && ownerAddress) {
    sendMail({
      to: ownerAddress,
      subject: `À rembourser dans Stripe · ${name}`,
      text: `Le remboursement automatique a échoué. À faire à la main : ${failedRefund}`,
    }).catch((error) => console.error("[mail] refund alert not sent", error));
  }
}
