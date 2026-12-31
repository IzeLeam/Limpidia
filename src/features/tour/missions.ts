export type MissionId = "taxFile" | "comparison" | "declaration" | "extension" | "simulator";
export type TourId = "free" | "plus";

export type Mission = {
  id: MissionId;
  title: string;
  hint: string;
  href: string;
  action: string;
  /** What the mascot says on that page, beside the element that carries `data-tour`. */
  speech?: { target: string; text: string };
};

const MISSIONS: Record<MissionId, Mission> = {
  taxFile: {
    id: "taxFile",
    title: "Remplir votre dossier",
    hint: "Le guide pose une question à la fois. Votre impôt se calcule en direct.",
    href: "/dossier",
    action: "Ouvrir mon dossier",
  },
  comparison: {
    id: "comparison",
    title: "Tester une idée",
    hint: "Un don, un enfant, des frais réels : créez une comparaison, changez une réponse, et voyez l’écart. La première est offerte.",
    href: "/comparaisons",
    action: "Tester une idée",
    speech: {
      target: "comparison",
      text: "Donnez un nom à votre idée, puis créez-la. Votre dossier, lui, ne bouge pas.",
    },
  },
  declaration: {
    id: "declaration",
    title: "Préparer votre déclaration",
    hint: "Copiez une case d’un clic, puis collez-la sur impots.gouv.fr.",
    href: "/declaration",
    action: "Voir mes cases",
    speech: {
      target: "declaration",
      text: "Touchez cette ligne : le montant est copié. Il ne reste qu’à le coller dans la même case sur impots.gouv.fr.",
    },
  },
  extension: {
    id: "extension",
    title: "Ajouter l’extension",
    hint: "Elle remplit le simulateur officiel avec votre dossier.",
    href: "/declaration",
    action: "Voir l’extension",
    speech: {
      target: "autofill",
      text: "Ajoutez l’extension ici, puis revenez sur cette page. Je vous attends.",
    },
  },
  simulator: {
    id: "simulator",
    title: "Remplir le simulateur officiel",
    hint: "Ouvrez-le, puis cliquez sur « Remplir la page ».",
    href: "/declaration",
    action: "Voir le simulateur",
    speech: {
      target: "autofill",
      text: "Ouvrez le simulateur, puis cliquez sur « Remplir la page ». Je m’occupe des cases.",
    },
  },
};

/** After the purchase, only what Plus adds: the tax file comes back if it was never filled in. */
export function listMissions(tour: TourId, done: MissionId[], canInstall: boolean): Mission[] {
  if (tour === "free") return [MISSIONS.taxFile, MISSIONS.comparison, MISSIONS.declaration];
  return [
    ...(done.includes("taxFile") ? [] : [MISSIONS.taxFile]),
    ...(canInstall ? [MISSIONS.extension, MISSIONS.simulator] : [MISSIONS.declaration]),
  ];
}
