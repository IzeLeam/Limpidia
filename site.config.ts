// Everything that changes from one SaaS to another lives here. Projects created from
// this template should mostly edit this file (plus their own pages), so merging
// template updates rarely conflicts. See README "Start a new project".

type Plan = { name: string; price: string; items: string[]; featured?: boolean };

export const siteConfig: {
  name: string;
  description: string;
  lang: string;
  plans: Plan[];
} = {
  name: "Your SaaS",
  description: "Your SaaS tagline goes here.",
  // <html lang>; also the language of the email templates you write
  lang: "en",

  // Pricing shown on the landing page. Billing itself is configured in lib/auth.ts
  // (Stripe plan "pro" + STRIPE_PRO_PRICE_ID).
  plans: [
    { name: "Free", price: "$0", items: ["Free feature one", "Free feature two"] },
    {
      name: "Pro",
      price: "$19",
      items: ["Everything in Free", "Pro feature one", "Pro feature two"],
      featured: true,
    },
  ],
};
