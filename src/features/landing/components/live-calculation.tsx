"use client";
import { useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { ANNEES, eur, parametres, valider, vierge, type Resultat } from "@/features/tax-form/model";
import { nombre } from "@/features/tax-statement/components/statement";
import { Commencer } from "@/components/get-started-link";
import { Compteur } from "@/components/ui/stepper";
import { Defilant } from "@/components/ui/animated-amount";
import { useScene, type Acteur } from "./mascot-director";

// Dernier millésime voté : la démonstration ne montre pas de paramètres provisoires
const ANNEE = ANNEES.find((a) => !parametres(a).provisoire) ?? ANNEES[0];
const BAREME = parametres(ANNEE).bareme;

type Foyer = { couple: boolean; enfants: number; salaires: number };

const VARIANTES = {
  don: { libelle: "un don de 500 € à une association", cases: (): Record<string, string> => ({ "7UF": "500" }) },
  enfant: { libelle: "un enfant de plus", cases: (f: Foyer): Record<string, string> => ({ "0CF": String(f.enfants + 1) }) },
  domicile: { libelle: "2 000 € d’aide à domicile", cases: (): Record<string, string> => ({ "7DB": "2000" }) },
};
type Variante = keyof typeof VARIANTES;

// Le moteur du dossier, sur les seuls salaires ; rien n'est envoyé.
// En couple, les salaires du foyer sont partagés à parts égales entre les deux déclarants.
function calculer(f: Foyer, extra: Record<string, string> = {}) {
  const total = f.salaires;
  return valider({
    ...vierge(),
    annee: ANNEE,
    situation: f.couple ? "M" : "C",
    "0CF": String(f.enfants),
    "1AJ": String(f.couple ? Math.ceil(total / 2) : total),
    "1BJ": String(f.couple ? Math.floor(total / 2) : 0),
    ...extra,
  }).resultat;
}

const groupe = new Intl.NumberFormat("fr-FR");
const MAX_ENFANTS = 9;
// Bornes du curseur : SMIC net imposable sur un an (≈ 17 700 € en 2025) arrondi au millier, et 150 000 €
const SMIC = 18000;
const PLAFOND = 150000;
// Accord français : singulier sous 2 (« 1,5 part »)
const pluriel = (n: number, mot: string) => `${nombre(n)} ${mot}${n >= 2 ? "s" : ""}`;

export function CalculDirect({ ouvert }: { ouvert: boolean }) {
  const [foyer, setFoyer] = useState<Foyer>({ couple: false, enfants: 0, salaires: 42000 });
  const [variante, setVariante] = useState<Variante | null>(null);
  const base = useMemo(() => calculer(foyer), [foyer]);
  const avec = useMemo(() => (variante ? calculer(foyer, VARIANTES[variante].cases(foyer)) : null), [foyer, variante]);
  const r = avec ?? base;
  const ecart = base && avec ? Math.round(avec.impotNet) - Math.round(base.impotNet) : 0;
  const { zone, demo } = useDemo(foyer, setFoyer, setVariante);

  return (
    <div className="calcul-direct" ref={zone}>
      <p className="phrase titre">
        Avec{" "}
        <ChampMontant valeur={foyer.salaires} changer={(v) => setFoyer((f) => ({ ...f, salaires: v }))} />{" "}
        de salaires nets imposables par an,{" "}
        <span className="bascule" role="group" aria-label="Situation">
          <button type="button" data-situation="seul" aria-pressed={!foyer.couple} onClick={() => setFoyer((f) => ({ ...f, couple: false }))}>seul(e)</button>
          <span aria-hidden>/</span>
          <button type="button" data-situation="couple" aria-pressed={foyer.couple} onClick={() => setFoyer((f) => ({ ...f, couple: true }))}>en couple</button>
        </span>{" "}
        et{" "}
        <Compteur valeur={foyer.enfants} max={MAX_ENFANTS} nom="Enfants à charge" retirer="Retirer un enfant à charge" ajouter="Ajouter un enfant à charge"
          changer={(enfants) => setFoyer((f) => ({ ...f, enfants }))} />{" "}
        {/* « enfant » s'accorde dans une place réservée au pluriel, calée à droite : la suite ne bouge pas */}
        <span className="cellule accord">
          <span className="mesure" aria-hidden>enfants</span>
          <span>{foyer.enfants >= 2 ? "enfants" : "enfant"}</span>
        </span>{" "}
        à charge :
      </p>

      <div className="equation-zone">
        {/* eslint-disable-next-line @next/next/no-img-element -- décor vectoriel, pas d'optimisation utile */}
        <img src="/filigrane.svg" alt="" className="filigrane" />
        {r && <Equation r={r} base={avec ? base : null} ecart={ecart} variante={variante} annonce={!demo} />}
      </div>

      <div className="suite">
        <div className="variantes" role="group" aria-label="Comparer avec">
          <span className="titre variantes-titre">Et avec</span>
          {(Object.keys(VARIANTES) as Variante[]).map((k) => (
            <button
              key={k}
              type="button"
              className="variante"
              data-variante={k}
              aria-pressed={variante === k}
              onClick={() => setVariante((v) => (v === k ? null : k))}
            >
              {VARIANTES[k].libelle}
            </button>
          ))}
        </div>
        <div className="appel">
          <Commencer ouvert={ouvert} className="btn-primary h-12 px-7 text-base">Créer mon dossier gratuit</Commencer>
        </div>
      </div>
    </div>
  );
}

// Démonstration : la mascotte vient jouer avec les paramètres, un geste toutes les quelques secondes,
// pour que le visiteur comprenne qu'il peut le faire (entrées, sorties et pauses : regie.tsx).
const PAUSE = 4500;
const PAUSE_ECART = 5500;
const GLISSE = 1600;
const POUCE = 16;

function useDemo(foyer: Foyer, setFoyer: Dispatch<SetStateAction<Foyer>>, setVariante: Dispatch<SetStateAction<Variante | null>>) {
  const zone = useRef<HTMLDivElement>(null);
  const tour = useRef(0);

  const salaires = (cible: number) => async (a: Acteur) => {
    const curseur = zone.current!.querySelector(".curseur")!, de = foyer.salaires;
    const pouce = (v: number): [number, number] => {
      const r = curseur.getBoundingClientRect();
      const f = Math.min(1, Math.max(0, (v - SMIC) / (PLAFOND - SMIC)));
      return [r.left + POUCE / 2 + f * (r.width - POUCE), r.top + r.height / 2];
    };
    await a.va(() => pouce(de));
    a.appuie(".glissiere");
    await a.glisse(GLISSE, (p) => {
      const brut = de + (cible - de) * p, v = Math.round(brut / 1000) * 1000;
      setFoyer((f) => (f.salaires === v ? f : { ...f, salaires: v }));
      return pouce(brut);
    });
    await a.attends(300);
    a.flane(".etape.total");
    await a.attends(PAUSE - GLISSE - 300);
  };
  const clic = (selecteur: string, geste: () => void, pause = PAUSE, souligne = selecteur) => async (a: Acteur) => {
    await a.va(selecteur);
    a.appuie(souligne);
    geste();
    await a.attends(450);
    a.flane(".etape.total");
    await a.attends(pause - 450);
  };
  const enfants = (d: 1 | -1) => clic(`[aria-label="${d > 0 ? "Ajouter" : "Retirer"} un enfant à charge"]`,
    () => setFoyer((f) => ({ ...f, enfants: Math.min(MAX_ENFANTS, Math.max(0, f.enfants + d)) })), PAUSE, ".compteur output");
  const couple = (c: boolean) => clic(`[data-situation="${c ? "couple" : "seul"}"]`, () => setFoyer((f) => ({ ...f, couple: c })));
  const variante = (v: Variante, choisie: boolean) => clic(`[data-variante="${v}"]`, () => setVariante(choisie ? v : null), choisie ? PAUSE_ECART : PAUSE);

  const demo = useScene(zone, (a) => {
    const gestes = [
      salaires(58000), couple(true), enfants(1), variante("don", true), variante("don", false), enfants(1), salaires(31000),
      couple(false), variante("domicile", true), variante("domicile", false), enfants(-1), enfants(-1), salaires(42000),
    ];
    return gestes[tour.current++ % gestes.length](a);
  });
  return { zone, demo };
}

// Le montant garde la largeur de sa plus longue valeur (la phrase ne bouge jamais) et se règle en glissant son soulignement
function ChampMontant({ valeur, changer }: { valeur: number; changer: (v: number) => void }) {
  return (
    <span className="champ-phrase glissiere">
      <span className="cellule">
        <span className="mesure" aria-hidden>{groupe.format(PLAFOND)}</span>
        <span className="valeur">{groupe.format(valeur)}</span>
      </span>
      &nbsp;€
      <Curseur valeur={valeur} changer={changer} />
    </span>
  );
}

// Le soulignement du salaire est un curseur : à la souris, au doigt ou aux flèches, par pas de 1 000 €
function Curseur({ valeur, changer }: { valeur: number; changer: (v: number) => void }) {
  return (
    <input
      type="range"
      className="curseur"
      min={SMIC}
      max={PLAFOND}
      step={1000}
      value={valeur}
      aria-label="Salaires nets imposables du foyer, par an"
      aria-valuetext={eur(valeur)}
      style={{ "--rempli": `${((valeur - SMIC) / (PLAFOND - SMIC)) * 100}%` } as React.CSSProperties}
      onChange={(e) => changer(Number(e.target.value))}
    />
  );
}

type Etape = { cle: string; op?: string; montant: number; libelle: string };

// Toujours les mêmes étapes, dans le même ordre : seuls les montants changent.
function etapes(r: Resultat): Etape[] {
  const brut = Math.round(r.impotBrut);
  const net = Math.round(r.impotNet);
  return [
    { cle: "salaires", montant: Math.round(r.membres.reduce((t, m) => t + m.salairesBrut, 0)), libelle: "Salaires déclarés" },
    { cle: "abattement", op: "−", montant: Math.round(r.membres.reduce((t, m) => t + m.deduction, 0)), libelle: "Abattement de 10 %" },
    { cle: "rni", op: "=", montant: Math.round(r.rni), libelle: "Revenu net imposable" },
    { cle: "bareme", op: "→", montant: brut, libelle: `Barème, ${pluriel(r.parts, "part")}` },
    { cle: "allegements", op: "−", montant: brut - net, libelle: "Décote, réductions et crédits" },
    { cle: "impot", op: "=", montant: Math.abs(net), libelle: net < 0 ? "Restitution" : `Impôt ${r.millesime}` },
  ];
}

function Equation({ r, base, ecart, variante, annonce }: { r: Resultat; base: Resultat | null; ecart: number; variante: Variante | null; annonce: boolean }) {
  const avant = base ? new Map(etapes(base).map((e) => [e.cle, e.montant])) : null;
  const liste = etapes(r);
  const total = liste.pop()!;
  const change = (e: Etape) => avant !== null && avant.get(e.cle) !== e.montant;
  return (
    <div className="equation">
      <ol className="etapes" aria-label={`Calcul de l’impôt sur le revenu ${r.millesime}, revenus ${r.revenus}`}>
        {liste.map((e) => (
          <li key={e.cle} className={`etape${change(e) ? " change" : ""}`}>
            {e.op && <span className="op titre" aria-hidden>{e.op}</span>}
            <span className="montant chiffre"><Defilant valeur={e.montant} /></span>
            {e.cle === "bareme" ? (
              <span className="libelle bareme"><span className="sr-only">{e.libelle}</span><Tranches qf={r.qf} /></span>
            ) : (
              <span className="libelle">{e.libelle}</span>
            )}
          </li>
        ))}
      </ol>
      <p className="etape total" aria-live={annonce ? "polite" : "off"}>
        <span className="op titre" aria-hidden>{total.op}</span>
        <span className="cellule reserve">
          <span className="mesure chiffre" aria-hidden>{eur(888888)}</span>
          <span className="montant chiffre"><Defilant valeur={total.montant} /></span>
        </span>
        <span className="libelle">{total.libelle}</span>
        <span key={`${variante}${ecart}`} className={`ecart ${ecart < 0 ? "favorable" : ecart > 0 ? "defavorable" : ""}`}>
          {variante && (ecart === 0 ? "Sans effet sur l’impôt" : `${eur(Math.abs(ecart))} d’impôt en ${ecart < 0 ? "moins" : "plus"}`)}
        </span>
      </p>
    </div>
  );
}

// Barème tranche par tranche, en retrait : hauteur = taux, remplissage = part du quotient ; seule la tranche atteinte est nette
function Tranches({ qf }: { qf: number }) {
  return (
    <span className="tranches" aria-hidden>
      {BAREME.map(([bas, haut, taux]) => {
        const plein = qf <= bas ? 0 : haut === Infinity ? 1 : Math.min(1, (qf - bas) / (haut - bas));
        const actuelle = qf >= bas && qf < haut;
        return (
          <span key={bas} className={`tranche${actuelle ? " actuelle" : ""}`} style={{ "--taux": taux / 0.45, "--plein": plein } as React.CSSProperties}>
            <span className="barre" />
            <span className="taux">{`${Math.round(taux * 100)}\u202f%`}</span>
          </span>
        );
      })}
    </span>
  );
}
