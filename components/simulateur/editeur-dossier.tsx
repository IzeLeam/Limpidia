"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { dossiersNavigateur, eur, valider, type DossierNavigateur, type Saisie, type Valeur } from "@/lib/fiscal/formulaire";
import { EnteteAnnee, Formulaire } from "./formulaire";
import { Releve } from "./resultat";
import { Statut, useEnregistrement } from "./enregistrement";
import { Picto } from "@/components/pictos";

// Clés de l'ancienne version (site statique), lisibles seulement sur le même domaine
const ANCIENNES_CLES = ["simuImpots.v2", "simuImpots.v1"] as const;

export function EditeurDossier({ initial, existe }: { initial: Saisie; existe: boolean }) {
  const [valeurs, setValeurs] = useState(initial);
  const [version, setVersion] = useState(0); // remonte le formulaire après une reprise (rubriques à rouvrir)
  const [anciens, setAnciens] = useState<DossierNavigateur[]>([]);
  const validation = useMemo(() => valider(valeurs), [valeurs]);
  const changer = useCallback((code: string, v: Valeur) => setValeurs((s) => ({ ...s, [code]: v })), []);
  const { etat, erreur } = useEnregistrement("/api/dossier", "PUT", { saisie: valeurs });

  // Premier passage : proposer les dossiers que l'ancienne version a laissés dans ce navigateur
  useEffect(() => {
    if (existe) return;
    const trouves = dossiersNavigateur(localStorage.getItem(ANCIENNES_CLES[0]), localStorage.getItem(ANCIENNES_CLES[1]));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage n'existe qu'après l'hydratation
    if (trouves.length) setAnciens(trouves);
  }, [existe]);

  return (
    <div className="simu">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
          <h1 className="titre text-[clamp(2.25rem,3.4vw,3rem)]">Mon dossier</h1>
          <EnteteAnnee annee={String(valeurs.annee)} />
        </div>
        <div className="flex items-center gap-5">
          <Statut etat={etat} erreur={erreur} />
          <Link href="/comparaisons" className="btn"><Picto nom="variantes" className="size-5" />Comparer</Link>
        </div>
      </div>

      {anciens.length > 0 && (
        <Reprise
          anciens={anciens}
          reprendre={(s) => { setValeurs(s); setVersion((v) => v + 1); setAnciens([]); }}
          ignorer={() => setAnciens([])}
        />
      )}

      <div className="mise-en-page">
        <aside><Formulaire key={version} valeurs={valeurs} changer={changer} validation={validation} /></aside>
        <section className="releve" id="releve" aria-label="Résultat">
          {validation.resultat
            ? <Releve r={validation.resultat} s={valeurs} />
            : <p className="vide">Le calcul reprendra une fois les champs signalés corrigés.</p>}
        </section>
      </div>

      {/* Petits écrans : le relevé est sous le formulaire, l'impôt reste en vue pendant la saisie */}
      {validation.resultat && (
        <a href="#releve" className="barre-impot">
          <span>{validation.resultat.impotNet < 0 ? "Crédits restitués" : `Impôt ${validation.resultat.millesime}`}</span>
          <strong className="chiffre">{eur(Math.abs(validation.resultat.impotNet))}</strong>
          <span className="voir">Relevé</span>
        </a>
      )}
    </div>
  );
}

function Reprise({ anciens, reprendre, ignorer }: { anciens: DossierNavigateur[]; reprendre: (s: Saisie) => void; ignorer: () => void }) {
  const [choix, setChoix] = useState(0);
  return (
    <div className="mb-8 border-t border-rule pt-5 text-sm">
      <p className="font-medium">
        {anciens.length > 1 ? `${anciens.length} dossiers de l'ancienne version sont enregistrés dans ce navigateur.` : "Un dossier de l'ancienne version est enregistré dans ce navigateur."}
      </p>
      <p className="mt-1 text-muted">Reprenez-le pour remplir votre dossier. Rien n&apos;est envoyé tant que vous ne l&apos;avez pas choisi.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {anciens.length > 1 && (
          <select aria-label="Dossier à reprendre" className="max-w-xs" value={choix} onChange={(e) => setChoix(Number(e.target.value))}>
            {anciens.map((a, i) => <option key={i} value={i}>{a.nom}</option>)}
          </select>
        )}
        <button type="button" className="btn btn-primary" onClick={() => reprendre(anciens[choix].saisie)}>Reprendre</button>
        <button type="button" className="btn" onClick={ignorer}>Ignorer</button>
      </div>
    </div>
  );
}
