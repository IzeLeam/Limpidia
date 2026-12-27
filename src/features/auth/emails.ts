import { siteConfig } from "@/config/site";
import { sendCustomerEmail } from "@/lib/email/mailer";

const { name } = siteConfig;

export const VERIFICATION_CODE_MINUTES = 10;

export function sendVerificationCode(to: string, code: string) {
  sendCustomerEmail(to, `${code} est votre code ${name}`, {
    preview: `Il est valable ${VERIFICATION_CODE_MINUTES} minutes.`,
    title: "Confirmez votre adresse",
    body: [
      `Saisissez ce code sur ${name} pour terminer la création de votre compte :`,
      { code },
      `Il est valable ${VERIFICATION_CODE_MINUTES} minutes. Ne le communiquez à personne : nous ne vous le demanderons jamais.`,
    ],
    reason: `Vous recevez cet e-mail parce que votre adresse a été utilisée pour ouvrir un compte ${name}. Si ce n’est pas vous, ignorez-le : sans ce code, le compte reste inactif.`,
  });
}

export function sendResetPasswordEmail(to: string, url: string) {
  sendCustomerEmail(to, `Changez votre mot de passe ${name}`, {
    preview: "Le lien est valable une heure.",
    title: "Choisissez un nouveau mot de passe",
    body: [
      `Vous avez demandé à changer le mot de passe de votre compte ${name}. Ce lien est valable une heure :`,
      { button: "Choisir un mot de passe", url },
      "Préparez votre kit de secours : il faudra le saisir pour rouvrir votre dossier chiffré.",
      `Si le bouton ne fonctionne pas, copiez cette adresse dans votre navigateur : ${url}`,
    ],
    reason:
      "Vous recevez cet e-mail parce qu’un changement de mot de passe a été demandé pour cette adresse. Si ce n’est pas vous, ignorez-le : votre mot de passe actuel ne change pas.",
  });
}
