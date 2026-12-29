import { READING_PAGE } from "@/config/extension";
import { siteConfig } from "@/config/site";

export const LIMPIDIA_URL = siteConfig.url;

export const LIMPIDIA_PAGES = {
  /** Asks for whatever is missing, sign-in or password, then offers the way back to the simulator. */
  signIn: "/extension/connexion",
  plus: "/tarifs",
  /** Never shown. */
  reading: READING_PAGE,
};
