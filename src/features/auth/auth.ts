import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { admin, captcha, emailOTP } from "better-auth/plugins";

import { db } from "@/db";
import * as schema from "@/db/auth-schema";
import { mailEnabled } from "@/lib/email/mailer";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";

import { VERIFICATION_CODE_MINUTES, sendResetPasswordEmail, sendVerificationCode } from "./emails";
import { IDENTIFY_PATH, identify } from "./identify";
import { passwordHook } from "./password-hook";
import { ac, roles } from "./permissions";
import { isSignUpAllowed } from "./sign-up-access";
import { socialProviders } from "./social-providers";

const env = process.env;

/** Empty when the captcha is off. */
export const turnstileSiteKey = env.TURNSTILE_SECRET_KEY ? (env.TURNSTILE_SITE_KEY ?? "") : "";

// The address is confirmed with a 6-digit code typed on the login page, instead of a link
const verificationCode = mailEnabled
  ? [
      emailOTP({
        overrideDefaultEmailVerification: true,
        expiresIn: VERIFICATION_CODE_MINUTES * 60,
        storeOTP: "hashed",
        // 3 wrong codes invalidate it (default); sends and checks are limited to 3/min per IP
        sendVerificationOTP: async ({ email, otp, type }) => {
          if (type === "email-verification") sendVerificationCode(email, otp);
        },
      }),
    ]
  : [];

// Optional bot protection (Cloudflare Turnstile) on the endpoints that take an email
const botProtection = env.TURNSTILE_SECRET_KEY
  ? [
      captcha({
        provider: "cloudflare-turnstile",
        secretKey: env.TURNSTILE_SECRET_KEY,
        endpoints: [
          "/sign-up/email",
          "/sign-in/email",
          "/request-password-reset",
          "/email-otp/send-verification-otp",
          IDENTIFY_PATH,
        ],
      }),
    ]
  : [];

/** Private app: only the invited addresses get an account, by email or through a provider. */
async function refuseUninvited({ email }: { email: string }) {
  if (isSignUpAllowed(email)) return;
  throw new APIError("FORBIDDEN", {
    code: "SIGNUP_CLOSED",
    message: "Cette adresse n'est pas invitée.",
  });
}

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  // The code only confirms an address: signing in or resetting a password with it is not offered
  disabledPaths: [
    "/sign-in/email-otp",
    "/email-otp/request-password-reset",
    "/forget-password/email-otp",
    "/email-otp/reset-password",
  ],

  emailAndPassword: {
    enabled: true,
    minPasswordLength: MIN_PASSWORD_LENGTH,
    // Without SMTP, accounts work unverified (no way to deliver the code)
    requireEmailVerification: mailEnabled,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: mailEnabled
      ? async ({ user, url }) => sendResetPasswordEmail(user.email, url)
      : undefined,
  },
  // Accounts left unverified are deleted after 7 days (cleanup service in docker-compose.yml)
  emailVerification: mailEnabled
    ? {
        sendOnSignUp: true,
        sendOnSignIn: true, // unverified sign-in attempt sends a fresh code
        autoSignInAfterVerification: true,
      }
    : undefined,

  socialProviders,
  // OAuth tokens encrypted with BETTER_AUTH_SECRET; rows written before stay readable as they are
  account: { encryptOAuthTokens: true },

  user: {
    // Self-service account deletion (GDPR); the member's tax file and scenarios cascade
    deleteUser: { enabled: true },
    // Optional: Google fills them, GitHub only has a full name, email sign-up requires them (password-hook.ts)
    additionalFields: {
      firstName: { type: "string", required: false },
      lastName: { type: "string", required: false },
    },
  },

  hooks: { before: passwordHook },
  databaseHooks: { user: { create: { before: refuseUninvited } } },

  plugins: [
    // Adds user.role ("user" by default, or "admin"); what each role may do is in permissions.ts
    admin({ ac, roles }),
    identify(),
    ...verificationCode,
    ...botProtection,
    nextCookies(), // must stay last
  ],
});
