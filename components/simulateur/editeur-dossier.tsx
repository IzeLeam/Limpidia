"use client";
import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { eur, nettoyer, valider, vierge, type Saisie, type Valeur } from "@/lib/fiscal/formulaire";
import { chiffrer, contexteDossier, dechiffrer } from "@/lib/coffre";
import { useCoffre, useDechiffre } from "@/components/coffre";
import { EnteteAnnee, Formulaire } from "./formulaire";
import { Releve } from "./resultat";
import { Statut, useEnregistrement } from "./enregistrement";
import { Picto } from "@/components/pictos";

// Le dossier chiffré passé par la page serveur, ouvert dans le navigateur (null : rien d'enregistré)
export function DossierChiffre({ donnees }: { donnees: string | null }) {
  // nettoyer : un dossier enregistré avant l'ajout d'une case la reçoit à sa valeur par défaut
  const initial = useDechiffre(donnees, async (dek, userId) =>
    donnees ? nettoyer(await dechiffrer(dek, donnees, contexteDossier(userId))) : vierge());
  return initial ? <EditeurDossier initial={initial} /> : null;
}

function EditeurDossier({ initial }: { initial: Saisie }) {
  const { dek, userId } = useCoffre();
  const [valeurs, setValeurs] = useState(initial);
  const validation = useMemo(() => valider(valeurs), [valeurs]);
  const changer = useCallback((code: string, v: Valeur) => setValeurs((s) => ({ ...s, [code]: v })), []);
  const { etat, erreur } = useEnregistrement("/api/dossier", "PUT", valeurs, async (v) => ({ donnees: await chiffrer(dek, v, contexteDossier(userId)) }));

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
