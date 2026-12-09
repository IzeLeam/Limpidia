import { createAuthClient } from "better-auth/react";
import { adminClient, inferAdditionalFields } from "better-auth/client/plugins";
import { stripeClient } from "@better-auth/stripe/client";
import type { auth } from "@/lib/auth";
import { identifyClient } from "@/lib/identify-client";

export const authClient = createAuthClient({
  plugins: [adminClient(), stripeClient({ subscription: true }), identifyClient(), inferAdditionalFields<typeof auth>()],
});
