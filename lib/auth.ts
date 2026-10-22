import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { stripe } from "@better-auth/stripe";
import Stripe from "stripe";
import { db } from "@/db";
import * as schema from "@/db/schema";

const env = process.env;

// Placeholder keeps the app bootable without Stripe; Stripe calls fail only when actually used.
export const stripeClient = new Stripe(env.STRIPE_SECRET_KEY || "sk_unset");

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: { enabled: true },
  // Providers are enabled only when their credentials are set
  socialProviders: {
    ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && {
      google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET },
    }),
    ...(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET && {
      github: { clientId: env.GITHUB_CLIENT_ID, clientSecret: env.GITHUB_CLIENT_SECRET },
    }),
  },
  plugins: [
    // adds user.role ("user" by default, "admin" for admins) + ban/impersonate APIs
    admin(),
    stripe({
      stripeClient,
      stripeWebhookSecret: env.STRIPE_WEBHOOK_SECRET ?? "",
      createCustomerOnSignUp: !!env.STRIPE_SECRET_KEY,
      subscription: {
        enabled: true,
        plans: [{ name: "pro", priceId: env.STRIPE_PRO_PRICE_ID ?? "" }],
      },
    }),
    nextCookies(), // must stay last
  ],
});

export type Session = typeof auth.$Infer.Session;
