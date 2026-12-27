"use client";
import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { eur, nettoyer, valider, vierge, type Saisie, type Valeur } from "@/features/tax-form/model";
import { chiffrer, contexteDossier, dechiffrer } from "@/features/vault/crypto";
import { useCoffre, useDechiffre } from "@/features/vault/components/vault-gate";
import { EntetePage } from "@/components/layout/page-header";
import { Formulaire } from "@/features/tax-form/components/tax-form";
import { Releve } from "@/features/tax-statement/components/statement";
import { Statut, useEnregistrement } from "@/components/autosave";
import { Guide, lireGuide, noterGuide } from "@/features/guide/components/guide";
import { Picto } from "@/components/ui/icon";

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
  const { etat, erreur } = useEnregistrement("/api/tax-file", "PUT", valeurs, async (v) => ({ donnees: await chiffrer(dek, v, contexteDossier(userId)) }));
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
      <EntetePage titre="Mon dossier">
        <Statut etat={etat} erreur={erreur} />
        <button type="button" className="btn" onClick={() => ouvrirGuide(true)}>Remplir avec le guide</button>
      </EntetePage>

      <div className="mise-en-page">
        <aside><Formulaire valeurs={valeurs} changer={changer} validation={validation} /></aside>
        <section className="releve" id="releve" aria-label="Résultat">
          {validation.resultat
            ? <Releve r={validation.resultat} s={valeurs} />
            : <p className="vide">Le calcul reprendra une fois les champs signalés corrigés.</p>}
          <nav className="suite-dossier" aria-label="Et ensuite">
            <Suite href="/comparaisons" picto="variantes">Comparer une idée</Suite>
            <Suite href="/declaration" picto="dossier">Reporter sur ma déclaration</Suite>
          </nav>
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

const Suite = ({ href, picto, children }: { href: string; picto: "variantes" | "dossier"; children: string }) => (
  <Link href={href}>
    <Picto nom={picto} className="size-5" />
    {children}
    <svg viewBox="0 0 12 12" aria-hidden><path d="M4.5 2.5 8 6l-3.5 3.5" /></svg>
  </Link>
);
