import type { NextConfig } from "next";

// If a foreign script ever ran in a page, it could not send a decrypted tax file to another site. Cloudflare: the
// captcha of the sign-in page
const CONTENT_SECURITY_POLICY =
  "connect-src 'self' https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'";

const nextConfig: NextConfig = {
  output: "standalone",
  headers: async () => [
    {
      source: "/(.*)",
      headers: [{ key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY }],
    },
  ],
  // Former webhook address, until the Stripe dashboard points to the new one
  rewrites: async () => [{ source: "/api/paiement/webhook", destination: "/api/webhooks/stripe" }],
};

export default nextConfig;
