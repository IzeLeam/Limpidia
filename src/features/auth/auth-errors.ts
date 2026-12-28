// One place to word Better Auth errors for users (and to translate them in a non-English project).
// Codes: better-auth's BASE_ERROR_CODES plus plugin ones (admin, email OTP) and the app's own.
const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Adresse e-mail ou mot de passe incorrect.",
  USER_ALREADY_EXISTS: "Un compte existe déjà avec cette adresse.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Un compte existe déjà avec cette adresse.",
  INVALID_PASSWORD: "Mot de passe incorrect.",
  PASSWORD_TOO_SHORT: "Ce mot de passe est trop court.",
  EMAIL_NOT_VERIFIED: "Vérifiez d'abord votre adresse : un nouveau code vient de vous être envoyé.",
  INVALID_TOKEN: "Ce lien est invalide ou a expiré. Demandez-en un nouveau.",
  SESSION_EXPIRED: "Votre session a expiré. Reconnectez-vous puis réessayez.",
  SESSION_NOT_FRESH: "Par sécurité, reconnectez-vous puis réessayez.",
  INVALID_OTP: "Ce code est incorrect.",
  OTP_EXPIRED: "Ce code a expiré. Demandez-en un nouveau.",
  TOO_MANY_ATTEMPTS: "Trop de codes erronés. Demandez-en un nouveau.",
  CREDENTIAL_ACCOUNT_NOT_FOUND: "Ce compte n'utilise pas de mot de passe.",
  SIGNUP_CLOSED: "Cette adresse n'est pas invitée. Demandez à l'administrateur de l'ajouter.",
  MISSING_RESPONSE: "Le contrôle anti-robot a échoué. Patientez quelques secondes puis réessayez.",
  VERIFICATION_FAILED:
    "Le contrôle anti-robot a échoué. Patientez quelques secondes puis réessayez.",
  UNKNOWN_ERROR: "Le contrôle anti-robot a échoué. Patientez quelques secondes puis réessayez.",
  NAME_REQUIRED: "Le prénom et le nom sont obligatoires.",
  UNREACHABLE: "Connexion perdue. Réessayez.",
};

export type AuthError = { code?: string; message?: string; status?: number };

export function authErrorMessage(error: AuthError | null | undefined) {
  if (!error) return "";
  // Better Auth rate-limits auth endpoints in production
  if (error.status === 429) return "Trop de tentatives. Patientez une minute puis réessayez.";
  // Ours (password-hook.ts): the message says what to change
  if (error.code === "WEAK_PASSWORD" && error.message) return error.message;
  // Better Auth words the others in English: never shown
  return MESSAGES[error.code ?? ""] ?? "Une erreur est survenue. Réessayez.";
}
