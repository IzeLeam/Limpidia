// Identité du site : nom, description (métadonnées, e-mails) et langue.
export const siteConfig = {
  name: "Limpidia",
  description: "Votre dossier d'impôt sur le revenu, calculé à chaque saisie, et ses comparaisons.",
  // Pages légales : vides, l'éditeur reste anonyme et aucune adresse n'est publiée.
  // Obligatoires pour vendre, avec EDITEUR_ADRESSE et EDITEUR_TELEPHONE dans .env (lib/vendeur.ts).
  publisher:
    "Luca Pourceau EI, entrepreneur individuel (micro-entreprise), RCS Rennes 991 171 125, SIRET 991 171 125 00016",
  contact: "contact@lucaprc.fr",
  // Affichée dans les conditions de vente et l'e-mail d'achat
  vat: "TVA non applicable, art. 293 B du CGI",
  // Médiateur de la consommation, affiché dans les conditions de vente
  mediator: "CM2C, 49 rue de Ponthieu, 75008 Paris",
  mediatorSite: "https://www.cm2c.net/declarer-un-litige.php",
  // <html lang>; also the language of the email templates you write
  lang: "fr",
};
