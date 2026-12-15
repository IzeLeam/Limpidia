"use client";
import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { NOM_MAX } from "@/lib/limites";
import { ecarts, valider, type Saisie, type Valeur } from "@/lib/fiscal/formulaire";
import { Formulaire } from "./formulaire";
import { Releve, Synthese, TableauComparaison } from "./resultat";
import { Statut, useEnregistrement } from "./enregistrement";

const texte = (v: Valeur | undefined) => (typeof v === "boolean" ? (v ? "cochée" : "non cochée") : v?.trim() ? v : "vide");

export function EditeurComparaison({ id, nomInitial, base, modificationsInitiales }: {
  id: string;
  nomInitial: string;
  base: Saisie;
  modificationsInitiales: Saisie;
}) {
  const router = useRouter();
  const [nom, setNom] = useState(nomInitial);
  // Seules les cases qui diffèrent du dossier sont gardées : revenir à la valeur du dossier efface la modification.
  const [modifications, setModifications] = useState(() => ecarts(base, { ...base, ...modificationsInitiales }));
  const valeurs = useMemo(() => ({ ...base, ...modifications }), [base, modifications]);
  const validationBase = useMemo(() => valider(base), [base]);
  const validation = useMemo(() => valider(valeurs), [valeurs]);
  const changer = useCallback((code: string, v: Valeur) => setModifications((m) => {
    const reste = { ...m };
    delete reste[code];
    return base[code] === v ? reste : { ...reste, [code]: v };
  }), [base]);
  const { etat, erreur } = useEnregistrement(`/api/comparaisons/${id}`, "PATCH", { nom, modifications });
  const [suppression, setSuppression] = useState("");
  const liste = `/comparaisons?saison=${base.annee}`;

  async function supprimer() {
    if (!confirm(`Supprimer la comparaison « ${nom || nomInitial} » ?`)) return;
    const rep = await fetch(`/api/comparaisons/${id}`, { method: "DELETE" }).catch(() => null);
    if (!rep?.ok) return setSuppression("Suppression impossible. Réessayez.");
    router.push(liste);
    router.refresh();
  }

  const codes = Object.keys(modifications);
  const rBase = validationBase.resultat;
  const rVariante = validation.resultat;

  return (
    <div className="simu">
      <Link href={liste} className="retour">
        <svg viewBox="0 0 12 12" aria-hidden><path d="M7.5 2.5 4 6l3.5 3.5" /></svg>
        Comparaisons
      </Link>
      <div className="mb-8 mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="w-full max-w-3xl">
          <label htmlFor="nom-comparaison" className="sr-only">Nom de la comparaison</label>
          <input id="nom-comparaison" value={nom} maxLength={NOM_MAX} onChange={(e) => setNom(e.target.value)} className="titre-editable" />
        </div>
        <div className="flex items-center gap-5">
          <Statut etat={etat} erreur={erreur} />
          <button type="button" className="btn text-danger hover:border-danger" onClick={supprimer}>Supprimer</button>
        </div>
        {suppression && <p role="alert" className="w-full text-sm text-danger">{suppression}</p>}
      </div>

      <div className="mise-en-page">
        <aside>
          <Formulaire valeurs={valeurs} changer={changer} validation={validation} base={base} />
        </aside>
        <section className="releve" aria-label="Comparaison">
          {codes.length === 0 ? (
            <p className="vide">Aucune case modifiée : la comparaison est identique au dossier.</p>
          ) : !rBase ? (
            <p className="vide">Le dossier contient des erreurs : corrigez-le d&apos;abord.</p>
          ) : !rVariante ? (
            <p className="vide">Le calcul reprendra une fois les champs signalés corrigés.</p>
          ) : (
            <>
              <div className="chapeau" aria-live="polite">
                <div className="synthese"><Synthese base={rBase} variante={rVariante} /></div>
              </div>
              <h2>Chiffres clés</h2>
              <TableauComparaison base={rBase} variante={rVariante} />
            </>
          )}

          {codes.length > 0 && (
            <>
              <h2>Cases modifiées</h2>
              <table>
                <tbody>
                  {codes.map((code) => (
                    <tr key={code}>
                      <td><span className="code">{code}</span></td>
                      <td className="m">{texte(base[code])} → {texte(modifications[code])}</td>
                      <td className="m"><button type="button" className="retablir" onClick={() => changer(code, base[code])}>Rétablir</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {rVariante && codes.length > 0 && (
            <details className="releve-complet">
              <summary>Relevé complet de la comparaison</summary>
              <Releve r={rVariante} s={valeurs} />
            </details>
          )}
        </section>
      </div>
    </div>
  );
}
