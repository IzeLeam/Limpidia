"use client";
import { useMemo, useRef, useState } from "react";
import { ANNEES, eur, parametres, valider, vierge } from "@/features/tax-form/model";
import { Defilant } from "@/components/ui/animated-amount";
import { useScene } from "./mascot-director";

const ANNEE = ANNEES.find((a) => !parametres(a).provisoire) ?? ANNEES[0];
const IDEES: { cle: string; libelle: string; cases: Record<string, string> }[] = [
  { cle: "don", libelle: "je donnais 500 € à une association", cases: { "7UF": "500" } },
  { cle: "prime", libelle: "je touchais 3 000 € de prime", cases: { "1AJ": "45000" } },
  { cle: "frais", libelle: "je déclarais 6 000 € de frais réels", cases: { "1AK": "6000" } },
  { cle: "loyers", libelle: "je louais un studio 3 000 € par an", cases: { "4BE": "3000" } },
];
// Le moteur du dossier, dans le navigateur
const impot = (cases: Record<string, string>) =>
  Math.round(valider({ ...vierge(), annee: ANNEE, situation: "C", "1AJ": "42000", ...cases }).resultat!.impotNet);
const signe = (n: number) => `${n > 0 ? "+" : "−"} ${eur(Math.abs(n))}`;
const sens = (n: number) => (n < 0 ? "favorable" : "defavorable");

// L'impôt du dossier et le même avec des idées cochées, l'un sous l'autre à la même échelle.
export function Comparaison() {
  const zone = useRef<HTMLDivElement>(null);
  const [choisies, setChoisies] = useState<string[]>(["don"]);
  const { base, effets, max } = useMemo(() => {
    const base = impot({}), effets = IDEES.map((c) => impot(c.cases) - base);
    return { base, effets, max: base + effets.reduce((t, e) => t + Math.max(0, e), 0) };
  }, []);
  const total = useMemo(() => impot(Object.assign({}, ...IDEES.filter((c) => choisies.includes(c.cle)).map((c) => c.cases))), [choisies]);
  const ecart = total - base;
  const basculer = (cle: string) => setChoisies((l) => (l.includes(cle) ? l.filter((x) => x !== cle) : [...l, cle]));

  const demo = useScene(zone, async (a) => {
    setChoisies([]);
    await a.attends(300);
    for (const cle of ["don", "frais", "prime", "loyers", "don"]) {
      await a.va(`[data-idee="${cle}"] .case-a-cocher`);
      a.appuie(`[data-idee="${cle}"]`);
      basculer(cle);
      await a.attends(400);
      a.flane(".barre-avec");
      await a.attends(1900);
    }
    await a.attends(3000);
  });

  return (
    <div className="comparaison" ref={zone}>
      <div className="idees entre" role="group" aria-labelledby="et-si">
        <p id="et-si" className="titre">Et si…</p>
        {IDEES.map((c, i) => (
          <button key={c.cle} type="button" data-idee={c.cle} aria-pressed={choisies.includes(c.cle)} onClick={() => basculer(c.cle)}>
            <span className="case-a-cocher" aria-hidden><svg viewBox="0 0 16 16"><path d="m3.5 8.5 3 3 6-7" /></svg></span>
            <span>{c.libelle}</span>
            <span className={`chiffre ${sens(effets[i])}`}>{signe(effets[i])}</span>
          </button>
        ))}
      </div>
      <div className="barres entre" style={{ "--base": base / max, "--total": total / max } as React.CSSProperties}>
        <div>
          <p><span>Votre dossier aujourd’hui</span><span className="chiffre">{eur(base)}</span></p>
          <div className="barre-ecart" aria-hidden><i /></div>
        </div>
        <div className="barre-avec">
          <p><span>Avec ces changements</span><span className="chiffre"><Defilant valeur={total} /></span></p>
          <div className={`barre-ecart ${sens(ecart)}`} aria-hidden><i /><b /></div>
        </div>
        <p className="verdict titre" aria-live={demo ? "off" : "polite"}>
          {ecart === 0 ? "Aucun écart" : <span className={sens(ecart)}>{eur(Math.abs(ecart))} d’impôt en {ecart < 0 ? "moins" : "plus"}</span>}
        </p>
      </div>
    </div>
  );
}
