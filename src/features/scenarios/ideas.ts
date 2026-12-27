// Idées chiffrées sur le dossier du membre : ce qu'une comparaison lui apprendrait
import { lire, valider, type Saisie } from "@/features/tax-form/model";

const IDEES: { libelle: string; code: string; montant: number }[] = [
  { libelle: "Donner 500 € à une association", code: "7UF", montant: 500 },
  { libelle: "Verser 1 000 € sur un plan d’épargne retraite", code: "6NS", montant: 1000 },
  { libelle: "Payer 1 000 € d’aide à domicile", code: "7DB", montant: 1000 },
  { libelle: "Toucher 3 000 € de prime", code: "1AJ", montant: 3000 },
];

// effet : écart d'impôt et de prélèvements sociaux, donné pour la première idée qui change quelque chose ; null pour les autres
export function apercuIdees(base: Saisie): { libelle: string; effet: number | null }[] {
  const total = (s: Saisie) => {
    const r = valider(s).resultat;
    return r && r.impotNet + r.prelevementsSociaux;
  };
  const depart = total(base);
  let montree = false;
  return IDEES.map(({ libelle, code, montant }) => {
    const arrivee = montree || depart === null ? null : total({ ...base, [code]: String((lire(base[code]) || 0) + montant) });
    const effet = arrivee === null || depart === null ? 0 : Math.round(arrivee - depart);
    if (effet) montree = true;
    return { libelle, effet: effet || null };
  });
}
