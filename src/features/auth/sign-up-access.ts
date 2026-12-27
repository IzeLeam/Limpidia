// Inscriptions réservées : seules les adresses listées dans SIGNUP_ALLOWED_EMAILS peuvent créer un compte,
// par e-mail comme par Google ou GitHub. Liste vide : aucune inscription possible. « * » : ouvertes à tous.
export function inscriptionAutorisee(email: string, liste = process.env.SIGNUP_ALLOWED_EMAILS ?? "") {
  const autorisees = liste.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean);
  return autorisees.includes("*") || autorisees.includes(email.trim().toLowerCase());
}

export const inscriptionsOuvertes = () => inscriptionAutorisee("*");
