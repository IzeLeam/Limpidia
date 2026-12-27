import { siteConfig } from "@/config/site";
import { mailEnabled, ownerAddress, sendMail } from "@/lib/email/mailer";

/** Members can write to the owner once SMTP and the receiving address are set. */
export const feedbackEnabled = mailEnabled && !!ownerAddress;

/** Plain text; the owner replies straight to the member. */
export const sendFeedback = (memberEmail: string, message: string) =>
  sendMail({
    to: ownerAddress,
    replyTo: { name: "", address: memberEmail },
    subject: `Avis d'un membre · ${siteConfig.name}`,
    text: `${message}\n\n${memberEmail}`,
  });
