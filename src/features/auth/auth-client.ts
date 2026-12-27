import { adminClient, emailOTPClient, inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import type { auth } from "./auth";
import { identifyClient } from "./identify-client";
import { ac, roles } from "./permissions";

export const authClient = createAuthClient({
  plugins: [
    adminClient({ ac, roles }),
    identifyClient(),
    emailOTPClient(),
    inferAdditionalFields<typeof auth>(),
  ],
});
