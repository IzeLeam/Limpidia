import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { admin, captcha, emailOTP } from "better-auth/plugins";
import type { GoogleProfile } from "better-auth/social-providers";

import { db } from "@/db";
import * as schema from "@/db/auth-schema";
import {
  VERIFICATION_CODE_MINUTES,
  sendResetPasswordEmail,
  sendVerificationCode,
} from "@/features/auth/emails";
import { mailEnabled } from "@/lib/email/mailer";

import { identify, identifyPath } from "./identify";
import { MIN_PASSWORD_LENGTH, checkPassword } from "./password";
import { ac, roles } from "./permissions";
import { isSignUpAllowed } from "./sign-up-access";

const env = process.env;

// Providers are enabled only when their credentials are set
const socialProviders = {
  ...(env.GOOGLE_CLIENT_ID &&
    env.GOOGLE_CLIENT_SECRET && {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        mapProfileToUser: (profile: GoogleProfile) => ({
          firstName: profile.given_name,
          lastName: profile.family_name,
        }),
      },
    }),
  ...(env.GITHUB_CLIENT_ID &&
    env.GITHUB_CLIENT_SECRET && {
      github: { clientId: env.GITHUB_CLIENT_ID, clientSecret: env.GITHUB_CLIENT_SECRET },
    }),
};

export type SocialProvider = "google" | "github";
export const enabledProviders = Object.keys(socialProviders) as SocialProvider[];

// Optional bot protection (Cloudflare Turnstile) on the endpoints that take an email
export const turnstileSiteKey = env.TURNSTILE_SECRET_KEY ? (env.TURNSTILE_SITE_KEY ?? "") : "";

// Every endpoint that sets a password goes through the same policy (lib/password.ts).
// set-password is server-only (auth.api.setPassword) but runs the same hooks.
const passwordPaths: Record<string, "password" | "newPassword"> = {
  "/sign-up/email": "password",
  "/change-password": "newPassword",
  "/reset-password": "newPassword",
  "/set-password": "newPassword",
};

const cleanName = (value: unknown) => (typeof value === "string" ? value.trim().slice(0, 100) : "");

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: MIN_PASSWORD_LENGTH,
    // Without SMTP, accounts work unverified (no way to deliver the link)
    requireEmailVerification: mailEnabled,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: mailEnabled
      ? async ({ user, url }) => sendResetPasswordEmail(user.email, url)
      : undefined,
  },
  // Verification is a 6-digit code typed on the login page (emailOTP plugin below sends it).
  // Accounts left unverified are deleted after 7 days (cleanup service in docker-compose.yml).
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
  // self-service account deletion (GDPR); the user's dossier and comparaisons cascade
  user: {
    deleteUser: { enabled: true },
    // Optional: Google fills them, GitHub only has a full name, email sign-up requires them (hook below)
    additionalFields: {
      firstName: { type: "string", required: false },
      lastName: { type: "string", required: false },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const field = passwordPaths[ctx.path];
      if (!field) return;
      const body = ctx.body as Record<string, unknown> | undefined;
      let userInputs: (string | undefined)[] = [];
      if (ctx.path === "/sign-up/email") {
        const firstName = cleanName(body?.firstName);
        const lastName = cleanName(body?.lastName);
        if (!firstName || !lastName) {
          throw new APIError("BAD_REQUEST", {
            code: "NAME_REQUIRED",
            message: "Le prénom et le nom sont obligatoires.",
          });
        }
        userInputs = [String(body?.email ?? ""), firstName, lastName];
      }
      const check = checkPassword(String(body?.[field] ?? ""), userInputs);
      if (!check.ok)
        throw new APIError("BAD_REQUEST", { code: "WEAK_PASSWORD", message: check.message });
      if (ctx.path === "/sign-up/email") {
        const [firstName, lastName] = userInputs.slice(1) as string[];
        // name stays Better Auth's display name, derived so the three never disagree
        return {
          context: { body: { ...body, firstName, lastName, name: `${firstName} ${lastName}` } },
        };
      }
    }),
  },
  databaseHooks: {
    user: {
      // Private app: only invited addresses (SIGNUP_ALLOWED_EMAILS) get an account, by email or OAuth.
      create: {
        before: async (user) => {
          if (!isSignUpAllowed(user.email)) {
            throw new APIError("FORBIDDEN", {
              code: "SIGNUP_CLOSED",
              message: "Cette adresse n'est pas invitée.",
            });
          }
        },
      },
    },
  },
  plugins: [
    // adds user.role ("user" by default, "admin" for admins); what each role may do is in lib/permissions.ts
    admin({ ac, roles }),
    identify(),
    ...(mailEnabled
      ? [
          emailOTP({
            overrideDefaultEmailVerification: true, // code instead of link
            expiresIn: VERIFICATION_CODE_MINUTES * 60,
            storeOTP: "hashed",
            // 3 wrong codes invalidate it (default); sends and checks are limited to 3/min per IP
            sendVerificationOTP: async ({ email, otp, type }) => {
              if (type === "email-verification") sendVerificationCode(email, otp);
            },
          }),
        ]
      : []),
    ...(env.TURNSTILE_SECRET_KEY
      ? [
          captcha({
            provider: "cloudflare-turnstile",
            secretKey: env.TURNSTILE_SECRET_KEY,
            endpoints: [
              "/sign-up/email",
              "/sign-in/email",
              "/request-password-reset",
              "/email-otp/send-verification-otp",
              identifyPath,
            ],
          }),
        ]
      : []),
    nextCookies(), // must stay last
  ],
});

export type Session = typeof auth.$Infer.Session;
