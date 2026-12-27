"use client";

// Un nombre entre deux boutons − et + ; aux bornes, le bouton s'efface mais garde le focus clavier.
export function Compteur({ valeur, changer, max, nom, retirer, ajouter }: {
  valeur: number; changer: (n: number) => void; max: number; nom: string; retirer: string; ajouter: string;
}) {
  return (
    <span className="compteur" role="group" aria-label={nom}>
      <button type="button" aria-label={retirer} aria-disabled={valeur === 0} onClick={() => changer(Math.max(0, valeur - 1))}>
        <svg viewBox="0 0 12 12" aria-hidden><path d="M3 6h6" /></svg>
      </button>
      <output>{valeur}</output>
      <button type="button" aria-label={ajouter} aria-disabled={valeur === max} onClick={() => changer(Math.min(max, valeur + 1))}>
        <svg viewBox="0 0 12 12" aria-hidden><path d="M3 6h6M6 3v6" /></svg>
      </button>
    </span>
  );
}
