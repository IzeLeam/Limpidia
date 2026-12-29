export const LIMPIDIA_URL = "https://impots.lucaprc.fr";

export const LIMPIDIA_PAGES = {
  /** Someone already signed in goes straight to the page named by `next`. */
  signIn: "/login?next=%2Fdeclaration",
  plus: "/tarifs",
  /** Opens the tax file and sends its boxes back to the extension. */
  autofill: "/remplissage",
};
