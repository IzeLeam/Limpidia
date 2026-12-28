/**
 * Private sign-up: only the addresses listed in SIGNUP_ALLOWED_EMAILS can create an account, by email as well as with
 * Google or GitHub. An empty list lets nobody in; "*" lets everyone in.
 */
export function isSignUpAllowed(email: string, list = process.env.SIGNUP_ALLOWED_EMAILS ?? "") {
  const allowed = list
    .split(/[\s,;]+/)
    .map((entry) => entry.toLowerCase())
    .filter(Boolean);
  return allowed.includes("*") || allowed.includes(email.trim().toLowerCase());
}

export const isSignUpOpen = () => isSignUpAllowed("*");
