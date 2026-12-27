"use client";
import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { NOM_MAX } from "@/config/limits";
import { ecarts, eur, nettoyer, nettoyerPartiel, valider, vierge, type Saisie, type Valeur } from "@/features/tax-form/model";
import { chiffrer, contexteComparaison, contexteDossier, dechiffrer } from "@/features/vault/crypto";
import { useCoffre, useDechiffre } from "@/features/vault/components/vault-gate";
import { Formulaire } from "@/features/tax-form/components/tax-form";
import { Detail, TableauComparaison, ecartTotal, signe } from "@/features/tax-statement/components/statement";
import { Statut, useEnregistrement } from "@/components/autosave";

const texte = (v: Valeur | undefined) => (typeof v === "boolean" ? (v ? "cochée" : "non cochée") : v?.trim() ? v : "vide");

// Dossier et comparaison chiffrés passés par la page serveur, ouverts dans le navigateur
export function ComparaisonChiffree({ id, dossier, donnees }: { id: string; dossier: string | null; donnees: string }) {
  const ouverte = useDechiffre(`${dossier}|${donnees}`, async (dek, userId) => {
    const c = await dechiffrer<{ nom: string; modifications: Saisie }>(dek, donnees, contexteComparaison(userId, id));
    const base = dossier ? nettoyer(await dechiffrer(dek, dossier, contexteDossier(userId))) : vierge();
    return { base, nom: c.nom, modifications: nettoyerPartiel(c.modifications) };
  });
  return ouverte
    ? <EditeurComparaison id={id} nomInitial={ouverte.nom} base={ouverte.base} modificationsInitiales={ouverte.modifications} />
    : null;
}

function EditeurComparaison({ id, nomInitial, base, modificationsInitiales }: {
  id: string;
  nomInitial: string;
  base: Saisie;
  modificationsInitiales: Saisie;
}) {
  const router = useRouter();
  const { dek, userId } = useCoffre();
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
  const { etat, erreur } = useEnregistrement(`/api/scenarios/${id}`, "PATCH", { nom, modifications }, async (c) => ({
    // nom vidé : on garde le précédent
    donnees: await chiffrer(dek, { nom: c.nom.trim().slice(0, NOM_MAX) || nomInitial, modifications: c.modifications }, contexteComparaison(userId, id)),
  }));
  const [suppression, setSuppression] = useState("");

  async function supprimer() {
    if (!confirm(`Supprimer la comparaison « ${nom || nomInitial} » ?`)) return;
    const rep = await fetch(`/api/scenarios/${id}`, { method: "DELETE" }).catch(() => null);
    if (!rep?.ok) return setSuppression("Suppression impossible. Réessayez.");
    router.push("/comparaisons");
    router.refresh();
  }

  const codes = Object.keys(modifications);
  const rBase = validationBase.resultat;
  const rVariante = validation.resultat;
  const ecart = rBase && rVariante ? Math.round(ecartTotal(rBase, rVariante)) : 0;
  const montant = ecart === 0 ? eur(0) : signe(ecart);

  return (
    <div className="simu">
      <Link href="/comparaisons" className="retour">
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
          <button type="button" className="btn btn-quiet px-3 text-danger" onClick={supprimer}>Supprimer</button>
        </div>
        {suppression && <p role="alert" className="w-full text-sm text-danger">{suppression}</p>}
      </div>

      <div className="mise-en-page">
        <aside>
          <Formulaire valeurs={valeurs} changer={changer} validation={validation} base={base} />
        </aside>
        <section className="releve" id="releve" aria-label="Comparaison">
          {codes.length === 0 ? (
            <p className="vide">Aucune case modifiée : la comparaison est identique au dossier.</p>
          ) : !rBase ? (
            <p className="vide">Le dossier contient des erreurs : corrigez-le d&apos;abord.</p>
          ) : !rVariante ? (
            <p className="vide">Le calcul reprendra une fois les champs signalés corrigés.</p>
          ) : (
            <>
              <div className="chapeau" aria-live="polite">
                <div className={`net ${ecart < 0 ? "favorable" : ecart > 0 ? "defavorable" : ""}`}>{montant}</div>
                <div className="etiquette">par rapport au dossier</div>
              </div>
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
              <summary>Détail du calcul</summary>
              <Detail r={rVariante} s={valeurs} />
            </details>
          )}
        </section>
      </div>

      {/* Small screens: the gap stays in view while typing, as in the tax file */}
      {rBase && rVariante && codes.length > 0 && (
        <a href="#releve" className="barre-impot">
          <span>Écart avec le dossier</span>
          <strong className="chiffre">{montant}</strong>
          <span className="voir">Relevé</span>
        </a>
      )}
    </div>
  );
}
