import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { stripe } from "@better-auth/stripe";
import Stripe from "stripe";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { mailEnabled, sendResetPasswordEmail, sendVerificationEmail } from "@/lib/mail";

const env = process.env;

export const stripeEnabled = !!env.STRIPE_SECRET_KEY;

// Placeholder keeps the app bootable without Stripe; Stripe calls fail only when actually used.
export const stripeClient = new Stripe(env.STRIPE_SECRET_KEY || "sk_unset");

// Providers are enabled only when their credentials are set
const socialProviders = {
  ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && {
    google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET },
  }),
  ...(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET && {
    github: { clientId: env.GITHUB_CLIENT_ID, clientSecret: env.GITHUB_CLIENT_SECRET },
  }),
};

export type SocialProvider = "google" | "github";
export const enabledProviders = Object.keys(socialProviders) as SocialProvider[];

// Statuses Stripe keeps billing (or may bill) for
const billableStatuses = new Set(["active", "trialing", "past_due", "unpaid", "incomplete", "paused"]);

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
    // Without SMTP, accounts work unverified (no way to deliver the link)
    requireEmailVerification: mailEnabled,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: mailEnabled
      ? async ({ user, url }) => sendResetPasswordEmail(user.email, url)
      : undefined,
  },
  emailVerification: mailEnabled
    ? {
        sendVerificationEmail: async ({ user, url }) => sendVerificationEmail(user.email, url),
        sendOnSignUp: true,
        sendOnSignIn: true, // unverified sign-in attempt re-sends the link
        autoSignInAfterVerification: true,
      }
    : undefined,
  socialProviders,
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
    // adds user.role ("user" by default, "admin" for admins) + ban/impersonate APIs
    admin(),
    stripe({
      stripeClient,
      stripeWebhookSecret: env.STRIPE_WEBHOOK_SECRET ?? "",
      createCustomerOnSignUp: stripeEnabled,
      subscription: {
        enabled: true,
        plans: [{ name: "pro", priceId: env.STRIPE_PRO_PRICE_ID ?? "" }],
      },
    }),
    nextCookies(), // must stay last
  ],
});

export type Session = typeof auth.$Infer.Session;
