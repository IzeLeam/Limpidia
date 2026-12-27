"use client";
import { createContext, useContext, type ReactNode } from "react";
import { emptyIfZero, type Saisie, type Validation, type Valeur } from "@/features/tax-form/model";
import type { Explication } from "@/features/tax-form/explanations";

// Valeurs, validation et, pour une comparaison, le dossier de base (les cases qui en diffèrent sont signalées).
// expliquee : la case où la mascotte est venue ; appeler la fait venir, ou repartir si elle y est déjà.
type Contexte = {
  valeurs: Saisie; changer: (code: string, v: Valeur) => void; validation: Validation; base?: Saisie;
  explications: Record<string, Explication>; expliquee: string | null; appeler: (code: string) => void;
};
const SaisieContexte = createContext<Contexte | null>(null);
export const FournisseurSaisie = SaisieContexte.Provider;

function useChamp(code: string) {
  const ctx = useContext(SaisieContexte);
  if (!ctx) throw new Error("Champ hors du formulaire");
  const { valeurs, changer, validation, base } = ctx;
  const desactive = validation.ignores.has(code);
  return {
    valeur: valeurs[code],
    changer: (v: Valeur) => changer(code, v),
    retablir: () => base && changer(code, base[code]),
    desactive,
    erreur: desactive ? undefined : validation.erreurs[code],
    notice: desactive ? undefined : validation.notices[code],
    modifie: base !== undefined && base[code] !== valeurs[code],
    valeurBase: base?.[code],
  };
}

const OFFICIEL = /^\d[A-Z][A-Z0-9]$/;
const Code = ({ code }: { code: string }) => (OFFICIEL.test(code) ? <span className="code">{code}</span> : null);
const texteBase = (v: Valeur | undefined) => (typeof v === "boolean" ? (v ? "cochée" : "non cochée") : v?.trim() ? v : "vide");

function Origine({ champ }: { champ: ReturnType<typeof useChamp> }) {
  if (!champ.modifie) return null;
  return (
    <p className="origine">
      Dossier : {texteBase(champ.valeurBase)}
      <button type="button" className="retablir" onClick={champ.retablir}>Rétablir</button>
    </p>
  );
}

function Erreur({ code, champ: { erreur, notice } }: { code: string; champ: ReturnType<typeof useChamp> }) {
  return erreur ? <p className="err" id={`e-${code}`}>{erreur}</p> : <Alerte>{notice}</Alerte>;
}

// Le libellé d'une case et son « ? » : la mascotte vient s'y poser, sa bulle s'ouvre par-dessus la page
function AvecAide({ code, children }: { code: string; children: ReactNode }) {
  const { explications, expliquee, appeler } = useContext(SaisieContexte)!;
  const texte = explications[code];
  if (!texte) return children;
  const ici = expliquee === code;
  return (
    <div className="avec-aide">
      {children}
      <button type="button" className="appel-aide" aria-expanded={ici} aria-controls={ici ? `x-${code}` : undefined}
        aria-label={OFFICIEL.test(code) ? `Expliquer la case ${code}` : "Expliquer cette case"} onClick={() => appeler(code)}>
        ?
      </button>
      {ici && <p className="explication" id={`x-${code}`}><strong>{texte[0]}</strong>{texte[1]}</p>}
    </div>
  );
}

function Entree({ code, entier, label, maxLength, placeholder }: { code: string; entier?: boolean; label?: string; maxLength?: number; placeholder?: string }) {
  const c = useChamp(code);
  return (
    <input
      id={code}
      name={code}
      inputMode={entier ? "numeric" : "decimal"}
      autoComplete="off"
      value={String(c.valeur ?? "")}
      onFocus={(e) => e.target.select()}
      onBlur={(e) => emptyIfZero(e.target.value) !== e.target.value && c.changer("")}
      onChange={(e) => c.changer(e.target.value)}
      disabled={c.desactive}
      maxLength={maxLength ?? 32}
      placeholder={placeholder}
      aria-label={label}
      aria-invalid={c.erreur ? true : undefined}
      aria-describedby={c.erreur ? `e-${code}` : undefined}
    />
  );
}

// Montant en euros (ou nombre entier) avec son libellé sur toute la largeur
export function Montant({ code, children, entier }: { code: string; children: ReactNode; entier?: boolean }) {
  const c = useChamp(code);
  return (
    <div className={`champ${c.modifie ? " modifie" : ""}`}>
      <AvecAide code={code}><label htmlFor={code}><Code code={code} />{children}</label></AvecAide>
      {entier ? <Entree code={code} entier /> : <div className="montant"><Entree code={code} /><span>€</span></div>}
      <Erreur code={code} champ={c} />
      <Origine champ={c} />
    </div>
  );
}

// Plusieurs cases côte à côte sous un même libellé (années de naissance, enfants, personnes)
export function Paire({ label, champs, annee }: { label: ReactNode; champs: [string, ReactNode][]; annee?: boolean }) {
  return (
    <div className="champ">
      <AvecAide code={champs[0][0]}><span className="label">{label}</span></AvecAide>
      <div className="deux">
        {champs.map(([code, sousLabel]) => <CelluleNommee key={code} code={code} sousLabel={sousLabel} annee={annee} />)}
      </div>
    </div>
  );
}

function CelluleNommee({ code, sousLabel, annee }: { code: string; sousLabel: ReactNode; annee?: boolean }) {
  const c = useChamp(code);
  return (
    <div className={c.modifie ? "modifie" : undefined}>
      <label htmlFor={code} className="sous-label"><Code code={code} />{sousLabel}</label>
      {annee
        ? <Entree code={code} entier maxLength={4} placeholder="aaaa" />
        : <div className="montant"><Entree code={code} /><span>€</span></div>}
      <Erreur code={code} champ={c} />
      <Origine champ={c} />
    </div>
  );
}

export function Case({ code, children }: { code: string; children: ReactNode }) {
  const c = useChamp(code);
  return (
    <>
      <AvecAide code={code}>
        <label className={`case${c.modifie ? " modifie" : ""}`}>
          <input type="checkbox" id={code} name={code} checked={c.valeur === true} disabled={c.desactive} onChange={(e) => c.changer(e.target.checked)} />
          <span><Code code={code} />{children}</span>
        </label>
      </AvecAide>
      <Alerte>{c.notice}</Alerte>
      {c.modifie && <Origine champ={c} />}
    </>
  );
}

export function Choix({ code, label, options, children }: { code: string; label: ReactNode; options: [string, string][]; children?: ReactNode }) {
  const c = useChamp(code);
  return (
    <div className={`champ${c.modifie ? " modifie" : ""}`}>
      <AvecAide code={code}><label htmlFor={code}>{label}</label></AvecAide>
      <select id={code} name={code} value={String(c.valeur)} onChange={(e) => c.changer(e.target.value)}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      {children}
      <Origine champ={c} />
    </div>
  );
}

type TypeCellule = "case" | "entier" | "annee";
const COLONNES = ["", "", "deux", "trois", "quatre", "cinq", "six"];

// Grille : une ligne par libellé, une case par colonne (membre du foyer, année, catégorie…)
export function Grille({ lignes, colonnes, entetes = true }: { lignes: [string, string[], TypeCellule?][]; colonnes: string[]; entetes?: boolean }) {
  return (
    <>
      {entetes && <Entetes textes={colonnes} />}
      {lignes.map(([libelle, codes, type]) => (
        <div className="grille" key={libelle}>
          <AvecAide code={codes[0]}><span className="label">{libelle}</span></AvecAide>
          <div className={COLONNES[colonnes.length]}>
            {codes.map((code, i) => <Cellule key={code} code={code} nom={`${libelle}, ${colonnes[i]} (${code})`} type={type} />)}
          </div>
        </div>
      ))}
    </>
  );
}

export function Entetes({ textes }: { textes: string[] }) {
  return (
    <div className={`${COLONNES[textes.length]} entetes`} aria-hidden>
      {textes.map((t) => <span key={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</span>)}
    </div>
  );
}

function Cellule({ code, nom, type }: { code: string; nom: string; type?: TypeCellule }) {
  const c = useChamp(code);
  const titre = c.modifie ? `Dossier : ${texteBase(c.valeurBase)}` : undefined;
  if (type === "case") {
    return (
      <div className={c.modifie ? "modifie" : undefined} title={titre}>
        <label className="case">
          <input type="checkbox" id={code} name={code} aria-label={nom} checked={c.valeur === true} disabled={c.desactive} onChange={(e) => c.changer(e.target.checked)} />
          <span className="code">{code}</span>
        </label>
      </div>
    );
  }
  return (
    <div className={c.modifie ? "modifie" : undefined} title={titre}>
      <label htmlFor={code} className="code">{code}</label>
      {type === "annee"
        ? <Entree code={code} entier maxLength={4} placeholder="aaaa" label={nom} />
        : <Entree code={code} entier={type === "entier"} label={nom} />}
      <Erreur code={code} champ={c} />
    </div>
  );
}

// Ce qui dépend de la saisie ou du millésime, et qu'il faut savoir sans le demander
export const Alerte = ({ children }: { children: ReactNode }) => (children ? <p className="aide" role="status">{children}</p> : null);

export function Section({ num, titre, ouvert, children }: { num: number; titre: string; ouvert?: boolean; children: ReactNode }) {
  return (
    <details className="section" open={ouvert}>
      <summary><span className="num">{num}</span>{titre}</summary>
      {children}
    </details>
  );
}

export function SousSection({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <details className="sous-section">
      <summary>{titre}</summary>
      {children}
    </details>
  );
}
