// One place to word Better Auth errors for users (and to translate them in a non-English project).
// Codes: better-auth's BASE_ERROR_CODES plus plugin ones (admin, stripe).
const messages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Incorrect email or password.",
  USER_ALREADY_EXISTS: "An account already exists with this email.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "An account already exists with this email.",
  PASSWORD_TOO_SHORT: "This password is too short.",
  EMAIL_NOT_VERIFIED: "Please verify your email first. We just sent you a new code.",
  INVALID_TOKEN: "This link is invalid or has expired. Request a new one.",
  SESSION_EXPIRED: "Your session has expired. Sign in again and retry.",
  SESSION_NOT_FRESH: "For your security, sign in again and retry.",
  INVALID_OTP: "This code is incorrect.",
  OTP_EXPIRED: "This code has expired. Send a new one.",
  TOO_MANY_ATTEMPTS: "Too many wrong codes. Send a new one.",
  CREDENTIAL_ACCOUNT_NOT_FOUND: "This account doesn't use a password.",
};

export function authErrorMessage(error: { code?: string; message?: string; status?: number } | null | undefined) {
  if (!error) return "";
  // Better Auth rate-limits auth endpoints in production
  if (error.status === 429) return "Too many attempts. Wait a minute and try again.";
  return (error.code && messages[error.code]) || error.message || "Something went wrong. Please try again.";
}
