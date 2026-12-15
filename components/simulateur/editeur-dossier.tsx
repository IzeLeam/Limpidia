"use client";
import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { eur, valider, type Saisie, type Valeur } from "@/lib/fiscal/formulaire";
import { EnteteAnnee, Formulaire, Saisons } from "./formulaire";
import { Releve } from "./resultat";
import { Statut, useEnregistrement } from "./enregistrement";
import { Picto } from "@/components/pictos";

// `reprise` : année dont le dossier a été repris, cette année n'ayant encore rien d'enregistré.
export function EditeurDossier({ initial, reprise }: { initial: Saisie; reprise: string | null }) {
  const annee = String(initial.annee);
  const [valeurs, setValeurs] = useState(initial);
  const validation = useMemo(() => valider(valeurs), [valeurs]);
  const changer = useCallback((code: string, v: Valeur) => setValeurs((s) => ({ ...s, [code]: v })), []);
  const { etat, erreur } = useEnregistrement("/api/dossier", "PUT", { annee, saisie: valeurs }, reprise !== null);

  return (
    <div className="simu">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
            <h1 className="titre text-[clamp(2.25rem,3.4vw,3rem)]">Mon dossier</h1>
            <EnteteAnnee annee={annee} />
          </div>
          <Saisons annee={annee} chemin="/dossier" />
        </div>
        <div className="flex items-center gap-5">
          <Statut etat={etat} erreur={erreur} />
          <Link href={`/comparaisons?saison=${annee}`} className="btn"><Picto nom="variantes" className="size-5" />Comparer</Link>
        </div>
      </div>

      {reprise && (
        <p className="mb-8 border-t border-rule pt-5 text-sm">
          Dossier repris de l&apos;impôt {reprise} : modifiez seulement ce qui a changé.
        </p>
      )}

      <div className="mise-en-page">
        <aside><Formulaire valeurs={valeurs} changer={changer} validation={validation} /></aside>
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
