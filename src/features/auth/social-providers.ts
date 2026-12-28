import type { GoogleProfile } from "better-auth/social-providers";

const env = process.env;

const keys = (clientId?: string, clientSecret?: string) =>
  clientId && clientSecret ? { clientId, clientSecret } : null;

const google = keys(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET);
const github = keys(env.GITHUB_CLIENT_ID, env.GITHUB_CLIENT_SECRET);

/**
 * The other ways to sign in, each enabled only when its keys are set. To add one: an entry here, its name and mark in
 * components/social-sign-in.tsx (the types ask for it), and what it sends us in the privacy page.
 */
export const socialProviders = {
  ...(google && {
    google: {
      ...google,
      mapProfileToUser: (profile: GoogleProfile) => ({
        firstName: profile.given_name,
        lastName: profile.family_name,
      }),
    },
  }),
  ...(github && { github }),
};

export type SocialProvider = keyof typeof socialProviders;
export const enabledProviders = Object.keys(socialProviders) as SocialProvider[];
