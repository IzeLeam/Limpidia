import type { BetterAuthClientPlugin } from "better-auth/client";

import type { identify } from "./identify";

/** Exposes `authClient.identify({ email })` with the types of the server endpoint. */
export const identifyClient = () =>
  ({
    id: "identify",
    $InferServerPlugin: {} as ReturnType<typeof identify>,
  }) satisfies BetterAuthClientPlugin;
