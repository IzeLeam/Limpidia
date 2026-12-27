import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Former webhook address, until the Stripe dashboard points to the new one
  rewrites: async () => [
    { source: "/api/paiement/webhook", destination: "/api/webhooks/stripe" },
  ],
};

export default nextConfig;
