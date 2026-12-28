import type { BetterAuthPlugin } from "better-auth";
import { createAuthEndpoint } from "better-auth/api";
import * as z from "zod";

export const IDENTIFY_PATH = "/identify";

/**
 * Identifier-first sign-in: the login page asks for the email, then shows the password step or the sign-up form.
 * This reveals whether an email has an account (the trade-off Google, Microsoft or Atlassian make), so the answer
 * is minimal and heavily rate limited; the optional captcha (features/auth/auth.ts) covers distributed attempts.
 */
export const identify = () =>
  ({
    id: "identify",
    endpoints: {
      identify: createAuthEndpoint(
        IDENTIFY_PATH,
        {
          method: "POST",
          body: z.object({ email: z.email().max(254) }),
          metadata: { noStore: true },
        },
        async (ctx) => {
          // same normalization as sign-up and sign-in (the client trims)
          const user = await ctx.context.internalAdapter.findUserByEmail(
            ctx.body.email.toLowerCase(),
          );
          // nothing else (providers, verification, ban) leaks from here
          return ctx.json({ next: user ? ("password" as const) : ("sign-up" as const) });
        },
      ),
    },
    // per client IP; Better Auth's limiter answers 429 past this
    rateLimit: [{ pathMatcher: (path) => path === IDENTIFY_PATH, window: 60, max: 5 }],
  }) satisfies BetterAuthPlugin;
