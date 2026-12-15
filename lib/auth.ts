import { betterAuth } from "better-auth";
import type { GoogleProfile } from "better-auth/social-providers";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin, captcha, emailOTP } from "better-auth/plugins";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { stripe } from "@better-auth/stripe";
import Stripe from "stripe";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { VERIFICATION_CODE_MINUTES, mailEnabled, sendResetPasswordEmail, sendVerificationCode } from "@/lib/mail";
import { siteConfig } from "@/site.config";
import { identify, identifyPath } from "@/lib/identify";
import { ac, roles } from "@/lib/permissions";
import { MIN_PASSWORD_LENGTH, checkPassword } from "@/lib/password";

const env = process.env;

export const stripeEnabled = !!env.STRIPE_SECRET_KEY;
// Checkout needs a key and a price; without both, pages hide the upgrade button.
export const billingEnabled = stripeEnabled && !!env.STRIPE_PRO_PRICE_ID;

// Placeholder keeps the app bootable without Stripe; Stripe calls fail only when actually used.
export const stripeClient = new Stripe(env.STRIPE_SECRET_KEY || "sk_unset");

// Providers are enabled only when their credentials are set
const socialProviders = {
  ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      mapProfileToUser: (profile: GoogleProfile) => ({ firstName: profile.given_name, lastName: profile.family_name }),
    },
  }),
  ...(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET && {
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

// Statuses Stripe keeps billing (or may bill) for
const billableStatuses = new Set(["active", "trialing", "past_due", "unpaid", "incomplete", "paused"]);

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
  // self-service account deletion (GDPR); Stripe cleanup runs in the delete hooks below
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
          throw new APIError("BAD_REQUEST", { code: "NAME_REQUIRED", message: "First and last name are required." });
        }
        userInputs = [String(body?.email ?? ""), firstName, lastName];
      }
      const check = checkPassword(String(body?.[field] ?? ""), userInputs);
      if (!check.ok) throw new APIError("BAD_REQUEST", { code: "WEAK_PASSWORD", message: check.message });
      if (ctx.path === "/sign-up/email") {
        const [firstName, lastName] = userInputs.slice(1) as string[];
        // name stays Better Auth's display name, derived so the three never disagree
        return { context: { body: { ...body, firstName, lastName, name: `${firstName} ${lastName}` } } };
      }
    }),
  },
  databaseHooks: {
    user: {
      delete: {
        // Runs for every user deletion (admin removeUser included). Throwing aborts the
        // deletion, so a user is never removed while Stripe keeps charging them.
        before: async (user) => {
          const customer = (user as { stripeCustomerId?: string | null }).stripeCustomerId;
          if (!customer || !stripeEnabled) return;
          for await (const sub of stripeClient.subscriptions.list({ customer, status: "all", limit: 100 })) {
            if (billableStatuses.has(sub.status)) await stripeClient.subscriptions.cancel(sub.id);
          }
        },
        // subscription.reference_id has no foreign key, so clean it up by hand
        after: async (user) => {
          await db.delete(schema.subscription).where(eq(schema.subscription.referenceId, user.id));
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
            endpoints: ["/sign-up/email", "/sign-in/email", "/request-password-reset", "/email-otp/send-verification-otp", identifyPath],
          }),
        ]
      : []),
    stripe({
      stripeClient,
      stripeWebhookSecret: env.STRIPE_WEBHOOK_SECRET ?? "",
      // created at first checkout instead: unverified or abandoned accounts never reach Stripe
      createCustomerOnSignUp: false,
      subscription: {
        enabled: true,
        plans: [{ name: "pro", priceId: env.STRIPE_PRO_PRICE_ID ?? "" }],
        // Invoices need a billing address; B2B customers can add their VAT number.
        // STRIPE_TAX_RATE_ID (optional) adds tax on top of the price.
        getCheckoutSessionParams: () => ({
          params: {
            locale: siteConfig.lang as Stripe.Checkout.SessionCreateParams.Locale,
            billing_address_collection: "required",
            tax_id_collection: { enabled: true },
            ...(env.STRIPE_TAX_RATE_ID && { subscription_data: { default_tax_rates: [env.STRIPE_TAX_RATE_ID] } }),
          },
        }),
      },
    }),
    nextCookies(), // must stay last
  ],
});

export type Session = typeof auth.$Infer.Session;
