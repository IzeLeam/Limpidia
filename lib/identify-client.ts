import type { BetterAuthClientPlugin } from "better-auth/client";
import type { identify } from "@/lib/identify";

// exposes authClient.identify({ email }) with the server endpoint's types
export const identifyClient = () =>
  ({
    id: "identify",
    $InferServerPlugin: {} as ReturnType<typeof identify>,
  }) satisfies BetterAuthClientPlugin;
