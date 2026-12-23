// Identité du site : nom, description (métadonnées, e-mails) et langue.
export const siteConfig = {
  name: "Limpidia",
  description: "Votre dossier d'impôt sur le revenu, calculé à chaque saisie, et ses comparaisons.",
  // Pages légales : vides, l'éditeur reste anonyme et aucune adresse n'est publiée.
  // Obligatoires pour vendre (lib/paiement.ts). editeur : nom, statut, SIRET et adresse postale.
  editeur: "",
  contact: "",
  // Médiateur de la consommation (nom, adresse, site), affiché dans les conditions de vente
  mediateur: "",
  // <html lang>; also the language of the email templates you write
  lang: "fr",
};
