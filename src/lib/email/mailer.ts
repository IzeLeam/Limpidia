import nodemailer, { type SendMailOptions } from "nodemailer";

import { seller } from "@/config/seller";
import { siteConfig } from "@/config/site";

import { renderHtml, renderText, type Email, type Site } from "./template";

const env = process.env;

/** Email features (verification, password reset, feedback) exist only when SMTP is configured. */
export const mailEnabled = !!(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);

/** Receives the members' feedback and a copy of every sale. Never shown on the site. */
export const ownerAddress = env.CONTACT_MAIL_TO;

/** The site's public address, for links inside emails. */
export const siteUrl = env.BETTER_AUTH_URL ?? "";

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
// The inbox shows the site's name rather than "noreply"
const from = sender.includes("<") ? sender : { name: siteConfig.name, address: sender };

/** Plain email, sent as is. Rejects when it could not be handed to the mail server. */
export async function sendMail(message: Omit<SendMailOptions, "from">) {
  if (!transporter) throw new Error("SMTP is not configured");
  await transporter.sendMail({ from, ...message });
}

/** Email footer. A sale also carries the seller's postal address and the terms of sale. */
function footer(isSale: boolean): Site {
  const { legalName, address } = seller;
  const publisher = [legalName, isSale && address].filter(Boolean).join(", ");
  return {
    name: siteConfig.name,
    url: siteUrl,
    identity: legalName && `${siteConfig.name} est édité par ${publisher}.`,
    links: [
      ...(isSale ? [["Conditions de vente", "/conditions-de-vente"] as [string, string]] : []),
      ["Confidentialité", "/confidentialite"],
      ["Mentions légales", "/mentions-legales"],
    ],
  };
}

/**
 * Sends an email to a customer without waiting: the response time must not reveal whether an account
 * exists (Better Auth). A failure is logged. A sale is copied to the owner.
 */
export function sendCustomerEmail(
  to: string,
  subject: string,
  email: Email,
  { isSale = false } = {},
) {
  if (!mailEnabled) return;
  const site = footer(isSale);
  sendMail({
    to,
    subject,
    bcc: isSale ? ownerAddress : undefined,
    replyTo: seller.contact || undefined,
    headers: { "Auto-Submitted": "auto-generated" }, // no out-of-office replies
    text: renderText(email, site),
    html: renderHtml(email, site),
  }).catch((error) =>
    // Without the subject: it can hold a verification code
    console.error(`[mail] ${isSale ? "sale" : "account"} email not sent`, error),
  );
}
