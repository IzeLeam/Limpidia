"use client";
import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { aReporter, eur, lire, nettoyer, valider, vierge, type Saisie, type Valeur } from "@/lib/fiscal/formulaire";
import { chiffrer, contexteDossier, dechiffrer } from "@/lib/coffre";
import { useCoffre, useDechiffre } from "@/components/coffre";
import { EnteteAnnee, Formulaire } from "./formulaire";
import { Releve } from "./resultat";
import { Statut, useEnregistrement } from "./enregistrement";
import { Guide, lireGuide, noterGuide } from "./guide";
import { Picto } from "@/components/pictos";

// Le dossier chiffré passé par la page serveur, ouvert dans le navigateur (null : rien d'enregistré)
export function DossierChiffre({ donnees }: { donnees: string | null }) {
  // nettoyer : un dossier enregistré avant l'ajout d'une case la reçoit à sa valeur par défaut
  const initial = useDechiffre(donnees, async (dek, userId) =>
    donnees ? nettoyer(await dechiffrer(dek, donnees, contexteDossier(userId))) : vierge());
  return initial ? <EditeurDossier initial={initial} neuf={!donnees} /> : null;
}

function EditeurDossier({ initial, neuf }: { initial: Saisie; neuf: boolean }) {
  const { dek, userId } = useCoffre();
  const [valeurs, setValeurs] = useState(initial);
  const validation = useMemo(() => valider(valeurs), [valeurs]);
  const changer = useCallback((code: string, v: Valeur) => setValeurs((s) => ({ ...s, [code]: v })), []);
  const [report, setReport] = useState(false);
  const { etat, erreur } = useEnregistrement("/api/dossier", "PUT", valeurs, async (v) => ({ donnees: await chiffrer(dek, v, contexteDossier(userId)) }));
  // Le guide s'ouvre seul sur un dossier jamais rempli, et se rouvre là où il en était s'il n'a pas été fermé
  const [guide, setGuide] = useState(() => lireGuide(userId)?.ouvert ?? neuf);
  const ouvrirGuide = (ouvert: boolean) => {
    noterGuide(userId, ouvert);
    setGuide(ouvert);
    scrollTo({ top: 0 });
  };

  if (guide) {
    return <Guide s={valeurs} modifier={setValeurs} validation={validation} userId={userId}
      statut={<Statut etat={etat} erreur={erreur} />} fermer={() => ouvrirGuide(false)} />;
  }
  return (
    <div className="simu">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
          <h1 className="titre text-[clamp(2.25rem,3.4vw,3rem)]">Mon dossier</h1>
          <EnteteAnnee annee={String(valeurs.annee)} />
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Statut etat={etat} erreur={erreur} />
          <button type="button" className="btn" onClick={() => ouvrirGuide(true)}>Remplir avec le guide</button>
          <button type="button" className="btn" aria-pressed={report} onClick={() => setReport((r) => !r)}>
            {report ? "Voir le relevé" : "À reporter"}
          </button>
          <Link href="/comparaisons" className="btn"><Picto nom="variantes" className="size-5" />Comparer</Link>
        </div>
      </div>

      <div className="mise-en-page">
        <aside><Formulaire valeurs={valeurs} changer={changer} validation={validation} /></aside>
        <section className="releve" id="releve" aria-label="Résultat">
          {report
            ? <AReporter s={valeurs} ignores={validation.ignores} />
            : validation.resultat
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

// Les cases du dossier à recopier sur la déclaration en ligne, avec une coche par case déjà reportée.
function AReporter({ s, ignores }: { s: Saisie; ignores: Set<string> }) {
  const lignes = aReporter(s, ignores);
  const [faites, setFaites] = useState<string[]>([]);
  const horsCases = ["autresRevenus", "autresReductions", "autresCredits"].some((k) => lire(s[k]) > 0);
  return (
    <>
      <h2>À reporter sur impots.gouv.fr</h2>
      <p className="mention">
        La déclaration en ligne est pré-remplie : vérifiez les montants déjà présents et saisissez les autres, case par case.
        Montants arrondis à l&apos;euro. {faites.length} case{faites.length > 1 ? "s" : ""} reportée{faites.length > 1 ? "s" : ""} sur {lignes.length}.
      </p>
      {lignes.length === 0 && <p className="vide">Aucune case remplie pour l&apos;instant.</p>}
      {lignes.map((l, i) => (
        <div key={l.code}>
          {l.rubrique !== lignes[i - 1]?.rubrique && <h3 className="mt-6 mb-2 font-semibold">{l.rubrique}</h3>}
          <label className="flex items-center gap-3 border-b border-rule py-2">
            <input type="checkbox" checked={faites.includes(l.code)}
              onChange={(e) => setFaites((f) => (e.target.checked ? [...f, l.code] : f.filter((c) => c !== l.code)))} />
            <span className="code">{l.code}</span>
            <span className="chiffre ml-auto">{l.valeur}</span>
            {l.valeur !== "cochée" && (
              <button type="button" className="retablir" aria-label={`Copier le montant de la case ${l.code}`}
                onClick={(e) => { e.preventDefault(); navigator.clipboard?.writeText(l.valeur); }}>
                Copier
              </button>
            )}
          </label>
        </div>
      ))}
      {horsCases && <p className="mention">Les montants saisis hors formulaire (autres revenus, réductions ou crédits) n&apos;ont pas de case ici : reportez-les dans celles qui leur correspondent.</p>}
    </>
  );
}
