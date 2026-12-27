// Inscriptions réservées : seules les adresses listées dans SIGNUP_ALLOWED_EMAILS peuvent créer un compte,
// par e-mail comme par Google ou GitHub. Liste vide : aucune inscription possible. « * » : ouvertes à tous.
export function isSignUpAllowed(email: string, list = process.env.SIGNUP_ALLOWED_EMAILS ?? "") {
  const allowed = list
    .split(/[\s,;]+/)
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes("*") || allowed.includes(email.trim().toLowerCase());
}

export const isSignUpOpen = () => isSignUpAllowed("*");
