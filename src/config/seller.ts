import { siteConfig } from "./site";

const { publisher: legalName, contact, mediator } = siteConfig;
const address = process.env.SELLER_ADDRESS ?? "";
const phone = process.env.SELLER_PHONE ?? "";

/** What the law asks a seller to publish. The address and phone come from .env: the repository is public. */
export const seller = {
  legalName,
  contact,
  mediator,
  address,
  phone,
  /** Everything needed to sell is filled in. */
  complete: !!(legalName && contact && mediator && address && phone),
};
