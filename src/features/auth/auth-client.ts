import { adminClient, emailOTPClient, inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import type { auth } from "./auth";
import { identifyClient } from "./identify-client";
import { ac, roles } from "./permissions";

/** Without network, the browser's fetch throws: answered as an error like any other, which every form already shows. */
const reachableFetch: typeof fetch = (input, init) =>
  fetch(input, init).catch(() => Response.json({ code: "UNREACHABLE" }, { status: 503 }));

export const authClient = createAuthClient({
  fetchOptions: { customFetchImpl: reachableFetch },
  plugins: [
    adminClient({ ac, roles }),
    identifyClient(),
    emailOTPClient(),
    inferAdditionalFields<typeof auth>(),
  ],
});
