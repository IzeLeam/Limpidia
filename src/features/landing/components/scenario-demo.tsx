"use client";
import { useMemo, useRef, useState } from "react";

import { AnimatedAmount } from "@/components/ui/animated-amount";
import { TAX_YEARS, getTaxParameters } from "@/features/tax-engine/tax-years";
import { blankAnswers } from "@/features/tax-form/answers";
import { validateAnswers } from "@/features/tax-form/validation";
import { formatEuros } from "@/lib/format";

import { useScene } from "./mascot-director";

const TAX_YEAR = TAX_YEARS.find((a) => !getTaxParameters(a).provisional) ?? TAX_YEARS[0];
const IDEAS: { vaultKey: string; label: string; checkboxes: Record<string, string> }[] = [
  { vaultKey: "don", label: "je donnais 500 € à une association", checkboxes: { "7UF": "500" } },
  { vaultKey: "prime", label: "je touchais 3 000 € de prime", checkboxes: { "1AJ": "45000" } },
  {
    vaultKey: "frais",
    label: "je déclarais 6 000 € de frais réels",
    checkboxes: { "1AK": "6000" },
  },
  {
    vaultKey: "loyers",
    label: "je louais un studio 3 000 € par an",
    checkboxes: { "4BE": "3000" },
  },
];
// Le moteur du dossier, dans le navigateur
const tax = (checkboxes: Record<string, string>) =>
  Math.round(
    validateAnswers({
      ...blankAnswers(),
      taxYear: TAX_YEAR,
      familyStatus: "C",
      "1AJ": "42000",
      ...checkboxes,
    }).result!.netTax,
  );
const formatSigned = (n: number) => `${n > 0 ? "+" : "−"} ${formatEuros(Math.abs(n))}`;
const sens = (n: number) => (n < 0 ? "favorable" : "defavorable");

// L'impôt du dossier et le même avec des idées cochées, l'un sous l'autre à la même échelle.
export function ScenarioDemo() {
  const zone = useRef<HTMLDivElement>(null);
  const [selectedIdeas, setChoisies] = useState<string[]>(["don"]);
  const { base, questionEffects, max } = useMemo(() => {
    const base = tax({}),
      questionEffects = IDEAS.map((c) => tax(c.checkboxes) - base);
    return {
      base,
      questionEffects,
      max: base + questionEffects.reduce((t, e) => t + Math.max(0, e), 0),
    };
  }, []);
  const total = useMemo(
    () =>
      tax(
        Object.assign(
          {},
          ...IDEAS.filter((c) => selectedIdeas.includes(c.vaultKey)).map((c) => c.checkboxes),
        ),
      ),
    [selectedIdeas],
  );
  const difference = total - base;
  const toggle = (vaultKey: string) =>
    setChoisies((l) => (l.includes(vaultKey) ? l.filter((x) => x !== vaultKey) : [...l, vaultKey]));

  const demo = useScene(zone, async (a) => {
    setChoisies([]);
    await a.wait(300);
    for (const vaultKey of ["don", "frais", "prime", "loyers", "don"]) {
      await a.goTo(`[data-idee="${vaultKey}"] .case-a-cocher`);
      a.press(`[data-idee="${vaultKey}"]`);
      toggle(vaultKey);
      await a.wait(400);
      a.stroll(".barre-avec");
      await a.wait(1900);
    }
    await a.wait(3000);
  });

  return (
    <div className="comparaison" ref={zone}>
      <div className="idees entre" role="group" aria-labelledby="et-si">
        <p id="et-si" className="heading">
          Et si…
        </p>
        {IDEAS.map((c, i) => (
          <button
            key={c.vaultKey}
            type="button"
            data-idee={c.vaultKey}
            aria-pressed={selectedIdeas.includes(c.vaultKey)}
            onClick={() => toggle(c.vaultKey)}
          >
            <span className="case-a-cocher" aria-hidden>
              <svg viewBox="0 0 16 16">
                <path d="m3.5 8.5 3 3 6-7" />
              </svg>
            </span>
            <span>{c.label}</span>
            <span className={`numeral ${sens(questionEffects[i])}`}>
              {formatSigned(questionEffects[i])}
            </span>
          </button>
        ))}
      </div>
      <div
        className="barres entre"
        style={{ "--base": base / max, "--total": total / max } as React.CSSProperties}
      >
        <div>
          <p>
            <span>Votre dossier aujourd’hui</span>
            <span className="numeral">{formatEuros(base)}</span>
          </p>
          <div className="barre-ecart" aria-hidden>
            <i />
          </div>
        </div>
        <div className="barre-avec">
          <p>
            <span>Avec ces changements</span>
            <span className="numeral">
              <AnimatedAmount value={total} />
            </span>
          </p>
          <div className={`barre-ecart ${sens(difference)}`} aria-hidden>
            <i />
            <b />
          </div>
        </div>
        <p className="verdict heading" aria-live={demo ? "off" : "polite"}>
          {difference === 0 ? (
            "Aucun écart"
          ) : (
            <span className={sens(difference)}>
              {formatEuros(Math.abs(difference))} d’impôt en {difference < 0 ? "moins" : "plus"}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
