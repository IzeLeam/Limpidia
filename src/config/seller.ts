// Mentions obligatoires de celui qui vend. L'adresse et le téléphone viennent de .env : le dépôt est public.
import { siteConfig } from "./site";

const { publisher: legalName, contact, mediator } = siteConfig;
const address = process.env.SELLER_ADDRESS ?? "",
  phone = process.env.SELLER_PHONE ?? "";
export const seller = {
  legalName,
  contact,
  mediator,
  address,
  phone,
  complete: !!(legalName && contact && mediator && address && phone),
};
