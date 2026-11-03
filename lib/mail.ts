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

// Better Auth recommends not awaiting sends: response time must not reveal whether an
// account exists. Failures are logged; the user can retry (sign in again / request a new link).
function sendInBackground(to: string, subject: string, text: string, html: string) {
  send(to, subject, text, html).catch((err) => console.error(`[mail] failed to send "${subject}"`, err));
}

function layout(title: string, body: string, url: string, cta: string) {
  return `<!doctype html><html><body style="margin:0;padding:32px 16px;background:#f6f6f6;font-family:system-ui,sans-serif;color:#0a0a0a">
<table role="presentation" width="100%" style="max-width:480px;margin:0 auto;background:#fff;border:1px solid #e8e8e8;border-radius:12px">
<tr><td style="padding:32px">
<h1 style="margin:0 0 12px;font-size:20px">${title}</h1>
<p style="margin:0 0 24px;font-size:14px;line-height:1.5;color:#444">${body}</p>
<a href="${url}" style="display:inline-block;padding:10px 18px;background:#0a0a0a;color:#fff;border-radius:8px;font-size:14px;text-decoration:none">${cta}</a>
<p style="margin:24px 0 0;font-size:12px;color:#6b6b6b">If you didn't request this, you can ignore this email.</p>
</td></tr></table></body></html>`;
}

export function sendVerificationEmail(to: string, url: string) {
  sendInBackground(
    to,
    `Verify your email · ${appName}`,
    `Confirm your email address by opening this link (valid for 1 hour):\n\n${url}\n\nIf you didn't create an account, ignore this email.`,
    layout("Verify your email", `Confirm your email address to finish creating your ${appName} account. The link is valid for 1 hour.`, url, "Verify email"),
  );
}

export function sendResetPasswordEmail(to: string, url: string) {
  sendInBackground(
    to,
    `Reset your password · ${appName}`,
    `Choose a new password by opening this link (valid for 1 hour):\n\n${url}\n\nIf you didn't ask for a reset, ignore this email.`,
    layout("Reset your password", "Someone asked to reset your password. The link is valid for 1 hour.", url, "Choose a new password"),
  );
}
