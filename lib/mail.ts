import nodemailer from "nodemailer";
import { siteConfig } from "@/site.config";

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
const from = env.MAIL_FROM || env.SMTP_USER;
const appName = siteConfig.name;

async function send(to: string, subject: string, text: string, html: string) {
  if (!transporter) throw new Error("SMTP is not configured");
  await transporter.sendMail({ from, to, subject, text, html });
}

// Avis des membres : actifs quand SMTP et l'adresse de réception sont renseignés. Texte brut, on répond directement au membre.
const avisVers = env.CONTACT_MAIL_TO;
export const avisActifs = mailEnabled && !!avisVers;

export async function envoyerAvis(membre: string, message: string) {
  if (!transporter || !avisVers) throw new Error("Avis non configurés");
  await transporter.sendMail({ from, to: avisVers, replyTo: { name: "", address: membre }, subject: `Avis d'un membre · ${appName}`, text: `${message}\n\n${membre}` });
}

// Better Auth recommends not awaiting sends: response time must not reveal whether an
// account exists. Failures are logged; the user can retry (sign in again / request a new link).
function sendInBackground(to: string, subject: string, text: string, html: string) {
  send(to, subject, text, html).catch((err) => console.error(`[mail] failed to send "${subject}"`, err));
}

// action: a button link, or a code to type in
function layout(title: string, body: string, action: { url: string; cta: string } | { code: string }) {
  return `<!doctype html><html lang="fr"><body style="margin:0;padding:32px 16px;background:#f6f6f6;font-family:system-ui,sans-serif;color:#0a0a0a">
<table role="presentation" width="100%" style="max-width:480px;margin:0 auto;background:#fff;border:1px solid #e8e8e8;border-radius:12px">
<tr><td style="padding:32px">
<h1 style="margin:0 0 12px;font-size:20px">${title}</h1>
<p style="margin:0 0 24px;font-size:14px;line-height:1.5;color:#444">${body}</p>
${"code" in action
  ? `<p style="margin:0;font-size:32px;font-weight:600;letter-spacing:8px;font-family:ui-monospace,monospace">${action.code}</p>`
  : `<a href="${action.url}" style="display:inline-block;padding:10px 18px;background:#0a0a0a;color:#fff;border-radius:8px;font-size:14px;text-decoration:none">${action.cta}</a>`}
<p style="margin:24px 0 0;font-size:12px;color:#6b6b6b">Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.</p>
</td></tr></table></body></html>`;
}

export const VERIFICATION_CODE_MINUTES = 10;

export function sendVerificationCode(to: string, code: string) {
  sendInBackground(
    to,
    `${code} : votre code de vérification ${appName}`,
    `Votre code de vérification : ${code}\n\nIl expire dans ${VERIFICATION_CODE_MINUTES} minutes. Si vous n'avez pas créé de compte, ignorez ce message.`,
    layout("Vérifiez votre adresse", `Saisissez ce code pour terminer la création de votre compte ${appName}. Il expire dans ${VERIFICATION_CODE_MINUTES} minutes.`, { code }),
  );
}

export function sendResetPasswordEmail(to: string, url: string) {
  sendInBackground(
    to,
    `Réinitialisation du mot de passe · ${appName}`,
    `Choisissez un nouveau mot de passe en ouvrant ce lien (valable une heure) :\n\n${url}\n\nSi vous n'avez rien demandé, ignorez ce message.`,
    layout("Réinitialiser le mot de passe", "Une réinitialisation de votre mot de passe a été demandée. Le lien est valable une heure.", { url, cta: "Choisir un nouveau mot de passe" }),
  );
}
