/** The site's identity: metadata, legal pages and emails. */
export const siteConfig = {
  name: "Limpidia",
  /** Written in the extension and in the pages made at build time, where APP_DOMAIN (.env) is unknown. */
  url: "https://limpidia.fr",
  description: "Votre dossier d'impôt sur le revenu, calculé à chaque saisie, et ses comparaisons.",
  // Legal pages. Empty: the publisher stays anonymous and no address is published.
  // Required to sell, with SELLER_ADDRESS and SELLER_PHONE in .env (config/seller.ts).
  publisher:
    "Luca Pourceau EI, entrepreneur individuel (micro-entreprise), RCS Rennes 991 171 125, SIRET 991 171 125 00016",
  contact: "contact@lucaprc.fr",
  // Shown in the terms of sale and in the purchase email
  vat: "TVA non applicable, art. 293 B du CGI",
  // Consumer mediator, shown in the terms of sale
  mediator: "CM2C, 49 rue de Ponthieu, 75008 Paris",
  mediatorSite: "https://www.cm2c.net/declarer-un-litige.php",
  // <html lang>; also the language of the email templates you write
  lang: "fr" as const,
};
