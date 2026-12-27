"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { aReporter, lire, nettoyer, valider, type LigneReport, type Saisie } from "@/features/tax-form/model";
import { contexteDossier, dechiffrer } from "@/features/vault/crypto";
import type { Offre } from "@/features/billing/billing";
import { useDechiffre } from "@/features/vault/components/vault-gate";
import { Acheter } from "@/features/billing/components/checkout-button";
import { FormulePlus } from "@/features/billing/components/plus-plan";
import { EnvoiOfficiel } from "./official-simulator-form";
import { BlurredRows, Reserve } from "@/features/billing/components/plus-only";

// Le dossier chiffré passé par la page serveur, ouvert dans le navigateur
export function DeclarationChiffree({ donnees, offre, admin }: { donnees: string | null; offre: Offre; admin: boolean }) {
  const ouvert = useDechiffre(donnees, async (dek, userId) => ({ s: donnees ? nettoyer(await dechiffrer(dek, donnees, contexteDossier(userId))) : null }));
  return ouvert ? <><Declaration s={ouvert.s} offre={offre} />{admin && ouvert.s && <EnvoiOfficiel s={ouvert.s} />}</> : null;
}

const APERCU = 3;
// The locked list always has this many rows, as tall as the offer beside it
const PREVIEW_ROWS = 10;
const FILLER = ["Salaires et pensions", "Heures supplémentaires", "Intérêts et dividendes", "Loyers reçus", "Épargne retraite",
  "Dons aux associations", "Emploi à domicile", "Garde d’enfants", "Prélèvement à la source"];

function Declaration({ s, offre }: { s: Saisie | null; offre: Offre }) {
  const lignes = useMemo(() => (s ? aReporter(s, valider(s).ignores) : []), [s]);
  const [faites, setFaites] = useState<string[]>([]);
  const horsCases = !!s && ["autresRevenus", "autresReductions", "autresCredits"].some((k) => lire(s[k]) > 0);
  const vide = <p className="vide">Aucune case remplie pour l’instant. <Link href="/dossier" className="lien">Remplir mon dossier</Link></p>;

  if (!offre.acces) {
    const shown = lignes.slice(0, APERCU);
    const reste = lignes.length - shown.length;
    return (
      <div className="mise-en-page">
        <div>
          {lignes.length === 0 && vide}
          <ul className="lignes-apercu">
            {shown.map((l) => (
              <li key={l.code}><span><span className="code">{l.code}</span>{l.rubrique}</span><span className="chiffre">{l.valeur}</span></li>
            ))}
            <li><span>{reste > 1 ? `Et ${reste} autres cases` : reste ? "Et une autre case" : "Les prochaines cases que vous remplirez"}</span><Reserve /></li>
            <BlurredRows labels={FILLER.slice(0, PREVIEW_ROWS - shown.length - 1)} />
          </ul>
        </div>
        <FormulePlus titre="Déclarez avec Plus" offre={offre}><Acheter remise={offre.soutien?.remise} /></FormulePlus>
      </div>
    );
  }

  if (lignes.length === 0) return vide;
  return (
    <div className="mise-en-page">
      <div>
        {lignes.map((l, i) => (
          <div key={l.code}>
            {l.rubrique !== lignes[i - 1]?.rubrique && <h2 className={`titre mb-2 text-[22px] ${i ? "mt-8" : ""}`}>{l.rubrique}</h2>}
            <LigneCase l={l} faite={faites.includes(l.code)}
              cocher={(oui) => setFaites((f) => (oui ? [...f, l.code] : f.filter((c) => c !== l.code)))} />
          </div>
        ))}
        {horsCases && <p className="mention">Les montants saisis hors formulaire (autres revenus, réductions ou crédits) n’ont pas de case ici : reportez-les dans celles qui leur correspondent.</p>}
      </div>
      <section className="releve" aria-label="Avancement">
        <div className="chapeau" aria-live="polite">
          <div className="net">{faites.length} / {lignes.length}</div>
          <div className="etiquette">{faites.length > 1 ? "cases reportées" : "case reportée"}</div>
        </div>
        <p className="mt-5">Vérifiez les montants déjà pré-remplis, saisissez les autres.</p>
        <a href="https://www.impots.gouv.fr/" target="_blank" rel="noreferrer" className="btn mt-5">Ouvrir impots.gouv.fr</a>
      </section>
    </div>
  );
}

function LigneCase({ l, faite, cocher }: { l: LigneReport; faite: boolean; cocher: (oui: boolean) => void }) {
  return (
    <label className="flex min-h-11 items-center gap-3 border-b border-line py-2">
      <input type="checkbox" className="size-[17px] accent-primary" checked={faite} onChange={(e) => cocher(e.target.checked)} />
      <span className="code">{l.code}</span>
      <span className="chiffre ml-auto text-[18px]">{l.valeur}</span>
      {l.valeur !== "cochée" && (
        <button type="button" className="retablir" aria-label={`Copier le montant de la case ${l.code}`}
          onClick={(e) => { e.preventDefault(); navigator.clipboard?.writeText(l.valeur); }}>
          Copier
        </button>
      )}
    </label>
  );
}
