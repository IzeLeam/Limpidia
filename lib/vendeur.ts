// Mentions obligatoires de celui qui vend. L'adresse et le téléphone viennent de .env : le dépôt est public.
import { siteConfig } from "@/site.config";

const { editeur: nom, contact, mediateur } = siteConfig;
const adresse = process.env.EDITEUR_ADRESSE ?? "", telephone = process.env.EDITEUR_TELEPHONE ?? "";
export const vendeur = { nom, contact, mediateur, adresse, telephone, complet: !!(nom && contact && mediateur && adresse && telephone) };
