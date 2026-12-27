// Mentions obligatoires de celui qui vend. L'adresse et le téléphone viennent de .env : le dépôt est public.
import { siteConfig } from "./site";

const { publisher: legalName, contact, mediator } = siteConfig;
const address = process.env.EDITEUR_ADRESSE ?? "", phone = process.env.EDITEUR_TELEPHONE ?? "";
export const seller = { legalName, contact, mediator, address, phone, complete: !!(legalName && contact && mediator && address && phone) };
