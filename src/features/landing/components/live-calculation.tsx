"use client";
import { useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";

import { AnimatedAmount } from "@/components/ui/animated-amount";
import { RangeSlider } from "@/components/ui/range-slider";
import { Stepper } from "@/components/ui/stepper";
import { GetStartedLink } from "@/features/navigation/components/get-started-link";
import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { TAX_YEARS, getTaxParameters } from "@/features/tax-engine/tax-years";
import { blankAnswers } from "@/features/tax-form/answers";
import { validateAnswers } from "@/features/tax-form/validation";
import { cn } from "@/lib/cn";
import { formatEuros, formatNumber } from "@/lib/format";

import { useScene, type Actor } from "./mascot-director";

// Dernier millésime voté : la démonstration ne montre pas de paramètres provisoires
const TAX_YEAR = TAX_YEARS.find((a) => !getTaxParameters(a).provisional) ?? TAX_YEARS[0];
const BRACKETS = getTaxParameters(TAX_YEAR).brackets;

type Household = { couple: boolean; childCount: number; wages: number };

const VARIANTS = {
  don: {
    label: "un don de 500 € à une association",
    checkboxes: (): Record<string, string> => ({ "7UF": "500" }),
  },
  child: {
    label: "un enfant de plus",
    checkboxes: (f: Household): Record<string, string> => ({ "0CF": String(f.childCount + 1) }),
  },
  homeHelp: {
    label: "2 000 € d’aide à domicile",
    checkboxes: (): Record<string, string> => ({ "7DB": "2000" }),
  },
};
type Variant = keyof typeof VARIANTS;

// Le moteur du dossier, sur les seuls salaires ; rien n'est envoyé.
// En couple, les salaires du foyer sont partagés à parts égales entre les deux déclarants.
function calculer(f: Household, extra: Record<string, string> = {}) {
  const total = f.wages;
  return validateAnswers({
    ...blankAnswers(),
    taxYear: TAX_YEAR,
    familyStatus: f.couple ? "M" : "C",
    "0CF": String(f.childCount),
    "1AJ": String(f.couple ? Math.ceil(total / 2) : total),
    "1BJ": String(f.couple ? Math.floor(total / 2) : 0),
    ...extra,
  }).result;
}

const numberFormat = new Intl.NumberFormat("fr-FR");
const MAX_CHILDREN = 9;
// Bornes du curseur : SMIC net imposable sur un an (≈ 17 700 € en 2025) arrondi au millier, et 150 000 €
const SMIC = 18000;
const CAP = 150000;
// Accord français : singulier sous 2 (« 1,5 part »)
const plural = (n: number, word: string) => `${formatNumber(n)} ${word}${n >= 2 ? "s" : ""}`;

export function CalculDirect({ isOpen }: { isOpen: boolean }) {
  const [household, setFoyer] = useState<Household>({ couple: false, childCount: 0, wages: 42000 });
  const [variant, setVariante] = useState<Variant | null>(null);
  const base = useMemo(() => calculer(household), [household]);
  const avec = useMemo(
    () => (variant ? calculer(household, VARIANTS[variant].checkboxes(household)) : null),
    [household, variant],
  );
  const r = avec ?? base;
  const difference = base && avec ? Math.round(avec.netTax) - Math.round(base.netTax) : 0;
  const { zone, demo } = useDemo(household, setFoyer, setVariante);

  return (
    <div className="calcul-direct" ref={zone}>
      <p className="phrase heading">
        Avec{" "}
        <AmountField
          value={household.wages}
          onChange={(v) => setFoyer((f) => ({ ...f, wages: v }))}
        />{" "}
        de salaires nets imposables par an,{" "}
        <span className="bascule" role="group" aria-label="Situation">
          <button
            type="button"
            data-situation="seul"
            aria-pressed={!household.couple}
            onClick={() => setFoyer((f) => ({ ...f, couple: false }))}
          >
            seul(e)
          </button>
          <span aria-hidden>/</span>
          <button
            type="button"
            data-situation="couple"
            aria-pressed={household.couple}
            onClick={() => setFoyer((f) => ({ ...f, couple: true }))}
          >
            en couple
          </button>
        </span>{" "}
        et{" "}
        <Stepper
          value={household.childCount}
          max={MAX_CHILDREN}
          name="Enfants à charge"
          decrementLabel="Retirer un enfant à charge"
          incrementLabel="Ajouter un enfant à charge"
          onChange={(childCount) => setFoyer((f) => ({ ...f, childCount }))}
        />{" "}
        {/* « enfant » s'accorde dans une place réservée au pluriel, calée à droite : la suite ne bouge pas */}
        <span className="cellule accord">
          <span className="mesure" aria-hidden>
            enfants
          </span>
          <span>{household.childCount >= 2 ? "enfants" : "enfant"}</span>
        </span>{" "}
        à charge :
      </p>

      <div className="equation-zone">
        {/* eslint-disable-next-line @next/next/no-img-element -- décor vectoriel, pas d'optimisation utile */}
        <img src="/watermark.svg" alt="" className="watermark" />
        {r && (
          <Equation
            r={r}
            base={avec ? base : null}
            difference={difference}
            variant={variant}
            announcement={!demo}
          />
        )}
      </div>

      <div className="suite">
        <div className="variantes" role="group" aria-label="Comparer avec">
          <span className="variantes-titre heading">Et avec</span>
          {(Object.keys(VARIANTS) as Variant[]).map((k) => (
            <button
              key={k}
              type="button"
              className="variante"
              data-variante={k}
              aria-pressed={variant === k}
              onClick={() => setVariante((v) => (v === k ? null : k))}
            >
              {VARIANTS[k].label}
            </button>
          ))}
        </div>
        <div className="appel">
          <GetStartedLink isOpen={isOpen} className="btn-primary h-12 px-7 text-base">
            Créer mon dossier gratuit
          </GetStartedLink>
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

function useDemo(
  household: Household,
  setFoyer: Dispatch<SetStateAction<Household>>,
  setVariante: Dispatch<SetStateAction<Variant | null>>,
) {
  const zone = useRef<HTMLDivElement>(null);
  const tour = useRef(0);

  const wages = (target: number) => async (a: Actor) => {
    const slider = zone.current!.querySelector("input[type=range]")!,
      de = household.wages;
    const thumb = (v: number): [number, number] => {
      const r = slider.getBoundingClientRect();
      const f = Math.min(1, Math.max(0, (v - SMIC) / (CAP - SMIC)));
      return [r.left + POUCE / 2 + f * (r.width - POUCE), r.top + r.height / 2];
    };
    await a.goTo(() => thumb(de));
    a.press(".glissiere");
    await a.follow(GLISSE, (p) => {
      const gross = de + (target - de) * p,
        v = Math.round(gross / 1000) * 1000;
      setFoyer((f) => (f.wages === v ? f : { ...f, wages: v }));
      return thumb(gross);
    });
    await a.wait(300);
    a.stroll(".etape.total");
    await a.wait(PAUSE - GLISSE - 300);
  };
  const clic =
    (selecteur: string, gesture: () => void, pause = PAUSE, highlight = selecteur) =>
    async (a: Actor) => {
      await a.goTo(selecteur);
      a.press(highlight);
      gesture();
      await a.wait(450);
      a.stroll(".etape.total");
      await a.wait(pause - 450);
    };
  const childCount = (d: 1 | -1) =>
    clic(
      `[aria-label="${d > 0 ? "Ajouter" : "Retirer"} un enfant à charge"]`,
      () =>
        setFoyer((f) => ({
          ...f,
          childCount: Math.min(MAX_CHILDREN, Math.max(0, f.childCount + d)),
        })),
      PAUSE,
      "output",
    );
  const couple = (c: boolean) =>
    clic(`[data-situation="${c ? "couple" : "seul"}"]`, () =>
      setFoyer((f) => ({ ...f, couple: c })),
    );
  const variant = (v: Variant, selected: boolean) =>
    clic(
      `[data-variante="${v}"]`,
      () => setVariante(selected ? v : null),
      selected ? PAUSE_ECART : PAUSE,
    );

  const demo = useScene(zone, (a) => {
    const gestures = [
      wages(58000),
      couple(true),
      childCount(1),
      variant("don", true),
      variant("don", false),
      childCount(1),
      wages(31000),
      couple(false),
      variant("homeHelp", true),
      variant("homeHelp", false),
      childCount(-1),
      childCount(-1),
      wages(42000),
    ];
    return gestures[tour.current++ % gestures.length](a);
  });
  return { zone, demo };
}

// Le montant garde la largeur de sa plus longue valeur (la phrase ne bouge jamais) et se règle en glissant son soulignement
function AmountField({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <span className="champ-phrase glissiere">
      <span className="cellule">
        <span className="mesure" aria-hidden>
          {numberFormat.format(CAP)}
        </span>
        <span className="valeur">{numberFormat.format(value)}</span>
      </span>
      &nbsp;€
      {/* The underline of the wages is a slider: mouse, finger or arrow keys, by steps of 1,000 € */}
      <RangeSlider
        value={value}
        min={SMIC}
        max={CAP}
        step={1000}
        label="Salaires nets imposables du foyer, par an"
        onChange={onChange}
      />
    </span>
  );
}

type Step = { vaultKey: string; op?: string; amount: number; label: string };

// Toujours les mêmes étapes, dans le même ordre : seuls les montants changent.
function steps(r: TaxResult): Step[] {
  const gross = Math.round(r.grossTax);
  const net = Math.round(r.netTax);
  return [
    {
      vaultKey: "salaires",
      amount: Math.round(r.members.reduce((t, m) => t + m.grossWages, 0)),
      label: "Salaires déclarés",
    },
    {
      vaultKey: "abattement",
      op: "−",
      amount: Math.round(r.members.reduce((t, m) => t + m.deduction, 0)),
      label: "Abattement de 10 %",
    },
    {
      vaultKey: "rni",
      op: "=",
      amount: Math.round(r.taxableIncome),
      label: "Revenu net imposable",
    },
    { vaultKey: "bareme", op: "→", amount: gross, label: `Barème, ${plural(r.shares, "part")}` },
    {
      vaultKey: "allegements",
      op: "−",
      amount: gross - net,
      label: "Décote, réductions et crédits",
    },
    {
      vaultKey: "impot",
      op: "=",
      amount: Math.abs(net),
      label: net < 0 ? "Restitution" : `Impôt ${r.taxYear}`,
    },
  ];
}

function Equation({
  r,
  base,
  difference,
  variant,
  announcement,
}: {
  r: TaxResult;
  base: TaxResult | null;
  difference: number;
  variant: Variant | null;
  announcement: boolean;
}) {
  const before = base ? new Map(steps(base).map((e) => [e.vaultKey, e.amount])) : null;
  const list = steps(r);
  const total = list.pop()!;
  const change = (e: Step) => before !== null && before.get(e.vaultKey) !== e.amount;
  return (
    <div className="equation">
      <ol
        className="etapes"
        aria-label={`Calcul de l’impôt sur le revenu ${r.taxYear}, revenus ${r.incomeYear}`}
      >
        {list.map((e) => (
          <li key={e.vaultKey} className={cn("etape", change(e) && "change")}>
            {e.op && (
              <span className="op heading" aria-hidden>
                {e.op}
              </span>
            )}
            <span className="montant numeral">
              <AnimatedAmount value={e.amount} />
            </span>
            {e.vaultKey === "bareme" ? (
              <span className="libelle bareme">
                <span className="sr-only">{e.label}</span>
                <TaxBands incomePerShare={r.incomePerShare} />
              </span>
            ) : (
              <span className="libelle">{e.label}</span>
            )}
          </li>
        ))}
      </ol>
      <p className="etape total" aria-live={announcement ? "polite" : "off"}>
        <span className="op heading" aria-hidden>
          {total.op}
        </span>
        <span className="cellule reserve">
          <span className="mesure numeral" aria-hidden>
            {formatEuros(888888)}
          </span>
          <span className="montant numeral">
            <AnimatedAmount value={total.amount} />
          </span>
        </span>
        <span className="libelle">{total.label}</span>
        <span
          key={`${variant}${difference}`}
          className={`ecart ${difference < 0 ? "favorable" : difference > 0 ? "defavorable" : ""}`}
        >
          {variant &&
            (difference === 0
              ? "Sans effet sur l’impôt"
              : `${formatEuros(Math.abs(difference))} d’impôt en ${difference < 0 ? "moins" : "plus"}`)}
        </span>
      </p>
    </div>
  );
}

// Barème tranche par tranche, en retrait : hauteur = taux, remplissage = part du quotient ; seule la tranche atteinte est nette
function TaxBands({ incomePerShare }: { incomePerShare: number }) {
  return (
    <span className="tranches" aria-hidden>
      {BRACKETS.map(([lower, upper, rate]) => {
        const plein =
          incomePerShare <= lower
            ? 0
            : upper === Infinity
              ? 1
              : Math.min(1, (incomePerShare - lower) / (upper - lower));
        const currentQuestion = incomePerShare >= lower && incomePerShare < upper;
        return (
          <span
            key={lower}
            className={cn("tranche", currentQuestion && "actuelle")}
            style={{ "--taux": rate / 0.45, "--plein": plein } as React.CSSProperties}
          >
            <span className="barre" />
            <span className="taux">{`${Math.round(rate * 100)}\u202f%`}</span>
          </span>
        );
      })}
    </span>
  );
}
