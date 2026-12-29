export const LIMPIDIA_URL = "https://impots.lucaprc.fr";

export const LIMPIDIA_PAGES = {
  /** Signing in leads straight to the page that sends the boxes. */
  signIn: "/login?next=%2Fremplissage",
  plus: "/tarifs",
  /** Opens the tax file and sends its boxes back to the extension. */
  autofill: "/remplissage",
};
