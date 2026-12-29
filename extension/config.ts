import { READING_PAGE } from "@/config/extension";

export const LIMPIDIA_URL = "https://impots.lucaprc.fr";

export const LIMPIDIA_PAGES = {
  /** Asks for whatever is missing, sign-in or password, then offers the way back to the simulator. */
  signIn: "/extension/connexion",
  plus: "/tarifs",
  /** Never shown. */
  reading: READING_PAGE,
};
