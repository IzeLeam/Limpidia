import { createAuthClient } from "better-auth/react";
import { adminClient, emailOTPClient, inferAdditionalFields } from "better-auth/client/plugins";
import { stripeClient } from "@better-auth/stripe/client";
import type { auth } from "@/lib/auth";
import { identifyClient } from "@/lib/identify-client";
import { ac, roles } from "@/lib/permissions";

export const authClient = createAuthClient({
  plugins: [adminClient({ ac, roles }), stripeClient({ subscription: true }), identifyClient(), emailOTPClient(), inferAdditionalFields<typeof auth>()],
});
