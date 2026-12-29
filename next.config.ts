import type { NextConfig } from "next";

import { SECURITY_HEADERS } from "./src/config/security-headers";

const nextConfig: NextConfig = {
  output: "standalone",
  headers: async () => SECURITY_HEADERS,
  // Former webhook address, until the Stripe dashboard points to the new one
  rewrites: async () => [{ source: "/api/paiement/webhook", destination: "/api/webhooks/stripe" }],
};

export default nextConfig;
