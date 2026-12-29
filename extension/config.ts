export const LIMPIDIA_URL = "https://impots.lucaprc.fr";

export const LIMPIDIA_PAGES = {
  /** Signing in leads to the page that sends the boxes, which then offers the way back to the simulator. */
  signIn: "/login?next=%2Fremplissage%3Fconnexion",
  plus: "/tarifs",
  /** Opens the tax file and sends its boxes back to the extension. */
  autofill: "/remplissage",
};
