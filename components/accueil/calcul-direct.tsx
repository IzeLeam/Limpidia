"use client";
import { useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import Link from "next/link";
import { ANNEES, eur, parametres, valider, vierge, type Resultat } from "@/lib/fiscal/formulaire";
import { nombre } from "@/components/simulateur/resultat";

// Dernier millésime voté : la démonstration ne montre pas de paramètres provisoires
const ANNEE = ANNEES.find((a) => !parametres(a).provisoire) ?? ANNEES[0];
const BAREME = parametres(ANNEE).bareme;

type Foyer = { couple: boolean; enfants: number; salaires: number };

const VARIANTES = {
  don: { libelle: "un don de 500 € à une association", cases: (): Record<string, string> => ({ "7UF": "500" }) },
  enfant: { libelle: "un enfant de plus", cases: (f: Foyer): Record<string, string> => ({ "0CF": String(f.enfants + 1) }) },
  domicile: { libelle: "2 000 € d’aide à domicile", cases: (): Record<string, string> => ({ "7DB": "2000" }) },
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

export function CalculDirect() {
  const [foyer, setFoyer] = useState<Foyer>({ couple: false, enfants: 0, salaires: 42000 });
  const [variante, setVariante] = useState<Variante | null>(null);
  const base = useMemo(() => calculer(foyer), [foyer]);
  const avec = useMemo(() => (variante ? calculer(foyer, VARIANTES[variante].cases(foyer)) : null), [foyer, variante]);
  const r = avec ?? base;
  const ecart = base && avec ? Math.round(avec.impotNet) - Math.round(base.impotNet) : 0;
  const { zone, main, demo } = useDemo(foyer, setFoyer, setVariante);

  return (
    <div className="calcul-direct" ref={zone}>
      <span className="main-demo" ref={main} aria-hidden><span className="bout"><span className="yeux"><i /><i /></span></span><span className="onde" /></span>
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
        <span className="compteur" role="group" aria-label="Enfants à charge">
          <button type="button" aria-label="Retirer un enfant à charge" aria-disabled={foyer.enfants === 0} onClick={() => setFoyer((f) => ({ ...f, enfants: Math.max(0, f.enfants - 1) }))}>
            <svg viewBox="0 0 12 12" aria-hidden><path d="M3 6h6" /></svg>
          </button>
          <output>{foyer.enfants}</output>
          <button type="button" aria-label="Ajouter un enfant à charge" aria-disabled={foyer.enfants === MAX_ENFANTS} onClick={() => setFoyer((f) => ({ ...f, enfants: Math.min(MAX_ENFANTS, f.enfants + 1) }))}>
            <svg viewBox="0 0 12 12" aria-hidden><path d="M3 6h6M6 3v6" /></svg>
          </button>
        </span>{" "}
        {/* « enfant » s'accorde dans une place réservée au pluriel, calée à droite : la suite ne bouge pas */}
        <span className="cellule accord">
          <span className="mesure" aria-hidden>enfants</span>
          <span>{foyer.enfants >= 2 ? "enfants" : "enfant"}</span>
        </span>{" "}
        à charge :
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
          <p>Ici, les seuls salaires. Votre dossier reprend toutes les cases de la déclaration.</p>
          <Link href="/login" className="btn btn-primary h-12 px-7 text-base">Se connecter</Link>
        </div>
      </div>
    </div>
  );
}

// Démonstration : une main discrète vient jouer avec les paramètres, un geste toutes les quelques secondes,
// pour que le visiteur comprenne qu'il peut le faire. Elle s'arrête dès qu'il touche vraiment une commande
// (clic, toucher, touche) et reprend après 60 s sans contact ; jamais avec « réduire les animations ».
const DEBUT = 2500;
const PAUSE = 4500;
const PAUSE_ECART = 5500;
const REPRISE = 60_000;
const DEPLACE = 850;
const GLISSE = 1600;
const POUCE = 16;

type Point = [number, number];

function useDemo(foyer: Foyer, setFoyer: Dispatch<SetStateAction<Foyer>>, setVariante: Dispatch<SetStateAction<Variante | null>>) {
  const zone = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLSpanElement>(null);
  const salaire = useRef(foyer.salaires);
  const [demo, setDemo] = useState(false);
  useEffect(() => { salaire.current = foyer.salaires; }, [foyer.salaires]);

  useEffect(() => {
    const el = zone.current, doigt = main.current;
    if (!el || !doigt || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let minuteur = 0, flane = 0, glisse = 0, i = 0, visible = true;
    let ici: Point = [0, 0];
    // Au repos, entre deux gestes, elle suit la souris du visiteur des yeux
    let libre = false, souris: [number, number] | null = null;

    // Positions relatives au calculateur
    const centre = (selecteur: string): Point => {
      const r = el.querySelector(selecteur)!.getBoundingClientRect(), z = el.getBoundingClientRect();
      return [r.left - z.left + r.width / 2, r.top - z.top + r.height / 2];
    };
    const pouce = (v: number): Point => {
      const r = el.querySelector(".curseur")!.getBoundingClientRect(), z = el.getBoundingClientRect();
      const f = Math.min(1, Math.max(0, (v - SMIC) / (PLAFOND - SMIC)));
      return [r.left - z.left + POUCE / 2 + f * (r.width - POUCE), r.top - z.top + r.height / 2];
    };
    // La position est sur le conteneur, l'appui sur le bout : les deux transformations ne se marchent jamais dessus
    const poser = ([x, y]: Point, duree: number, courbe = "cubic-bezier(0.45, 0, 0.2, 1)") => {
      ici = [x, y];
      doigt.style.transition = duree ? `transform ${duree}ms ${courbe}, opacity 400ms` : "opacity 400ms";
      doigt.style.transform = `translate(${x}px, ${y}px)`;
    };
    const appuyer = (selecteur: string) => {
      doigt.querySelector(".bout")?.animate([{ transform: "scale(1)" }, { transform: "scale(0.72)" }, { transform: "scale(1)" }], { duration: 420, easing: "ease-out" });
      doigt.querySelector(".onde")?.animate([{ transform: "scale(0.6)", opacity: 0.7 }, { transform: "scale(2.4)", opacity: 0 }], { duration: 700, easing: "ease-out" });
      el.querySelector(selecteur)?.animate([{ backgroundColor: lavis, offset: 0 }], { duration: 1600, easing: "ease-out" });
    };

    const glisser = (cible: number) => {
      const de = salaire.current, t0 = performance.now();
      const pas = (t: number) => {
        const p = Math.min(1, (t - t0) / GLISSE);
        const brut = de + (cible - de) * (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
        const v = Math.round(brut / 1000) * 1000;
        setFoyer((f) => (f.salaires === v ? f : { ...f, salaires: v }));
        poser(pouce(brut), 0);
        if (p < 1) glisse = requestAnimationFrame(pas);
      };
      glisse = requestAnimationFrame(pas);
    };
    const enfants = (d: number) => setFoyer((f) => ({ ...f, enfants: Math.min(MAX_ENFANTS, Math.max(0, f.enfants + d)) }));
    const couple = (c: boolean) => setFoyer((f) => ({ ...f, couple: c }));
    const plus = '[aria-label="Ajouter un enfant à charge"]', moins = '[aria-label="Retirer un enfant à charge"]';
    // [où va la main, ce qui se souligne d'un lavis, geste, temps avant le suivant]
    const scenes: [() => Point, string, () => void, number][] = [
      [() => pouce(salaire.current), ".glissiere", () => glisser(58000), PAUSE],
      [() => centre('[data-situation="couple"]'), '[data-situation="couple"]', () => couple(true), PAUSE],
      [() => centre(plus), ".compteur output", () => enfants(1), PAUSE],
      [() => centre('[data-variante="don"]'), '[data-variante="don"]', () => setVariante("don"), PAUSE_ECART],
      [() => centre('[data-variante="don"]'), '[data-variante="don"]', () => setVariante(null), PAUSE],
      [() => centre(plus), ".compteur output", () => enfants(1), PAUSE],
      [() => pouce(salaire.current), ".glissiere", () => glisser(31000), PAUSE],
      [() => centre('[data-situation="seul"]'), '[data-situation="seul"]', () => couple(false), PAUSE],
      [() => centre('[data-variante="domicile"]'), '[data-variante="domicile"]', () => setVariante("domicile"), PAUSE_ECART],
      [() => centre('[data-variante="domicile"]'), '[data-variante="domicile"]', () => setVariante(null), PAUSE],
      [() => centre(moins), ".compteur output", () => enfants(-1), PAUSE],
      [() => centre(moins), ".compteur output", () => enfants(-1), PAUSE],
      [() => pouce(salaire.current), ".glissiere", () => glisser(42000), PAUSE],
    ];
    // Après le clic, la main s'écarte un peu, comme une vraie main qui se relâche
    const flaner = () => {
      const angle = (Math.random() * 150 - 30) * (Math.PI / 180), d = 28 + Math.random() * 32;
      poser([ici[0] + Math.cos(angle) * d, ici[1] + Math.sin(angle) * d], 1400, "cubic-bezier(0.45, 0, 0.55, 1)");
      regarder(centre(".etape.total"));
      flane = window.setTimeout(() => { libre = true; suivreSouris(); }, 1700);
    };
    const suivreSouris = () => {
      if (!libre || !souris) return;
      const z = el.getBoundingClientRect();
      regarder([souris[0] - z.left, souris[1] - z.top]);
    };
    const bouge = (e: PointerEvent) => { souris = [e.clientX, e.clientY]; suivreSouris(); };
    // Les yeux regardent où la bulle va, puis le résultat qu'elle vient de changer
    const yeux = doigt.querySelector<HTMLElement>(".yeux")!;
    const regarder = ([x, y]: Point) => {
      const dx = x - ici[0], dy = y - ici[1], n = Math.hypot(dx, dy) || 1;
      yeux.style.translate = `${(dx / n) * 3}px ${(dy / n) * 3}px`;
    };
    const lavis = getComputedStyle(el).getPropertyValue("--accent-wash").trim() || "transparent";

    const suivant = () => {
      if (document.hidden || !visible) { minuteur = window.setTimeout(suivant, 1000); return; }
      const [vers, souligne, geste, attente] = scenes[i++ % scenes.length];
      setDemo(true);
      const apparait = doigt.style.opacity !== "1";
      if (apparait) { const [x, y] = vers(); poser([x + 40, y + 60], 0); }
      // Laisse le navigateur placer la main avant de la faire glisser (et apparaître)
      requestAnimationFrame(() => {
        doigt.style.opacity = "1";
        const cible = vers();
        libre = false;
        regarder(cible);
        // Elle regarde d'abord, puis y va
        minuteur = window.setTimeout(() => {
          poser(cible, DEPLACE);
          minuteur = window.setTimeout(() => {
            appuyer(souligne);
            geste();
            flane = window.setTimeout(flaner, souligne === ".glissiere" ? GLISSE + 300 : 450);
            minuteur = window.setTimeout(suivant, attente);
          }, DEPLACE + 120);
        }, apparait ? 0 : 380);
      });
    };
    const arreter = () => {
      libre = false;
      clearTimeout(minuteur);
      clearTimeout(flane);
      cancelAnimationFrame(glisse);
      doigt.style.opacity = "0";
      setDemo(false);
      minuteur = window.setTimeout(suivant, REPRISE);
    };
    // Seul un vrai contact avec une commande arrête la démo ; survoler la page ne compte pas
    const contact = (e: Event) => { if ((e.target as Element).closest?.("button, input, a")) arreter(); };

    const obs = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    obs.observe(el);
    for (const t of ["pointerdown", "keydown", "touchstart"]) el.addEventListener(t, contact, { passive: true });
    window.addEventListener("pointermove", bouge, { passive: true });
    minuteur = window.setTimeout(suivant, DEBUT);
    return () => {
      window.removeEventListener("pointermove", bouge);
      clearTimeout(minuteur);
      clearTimeout(flane);
      cancelAnimationFrame(glisse);
      obs.disconnect();
      for (const t of ["pointerdown", "keydown", "touchstart"]) el.removeEventListener(t, contact);
    };
  }, [setFoyer, setVariante]);

  return { zone, main, demo };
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
    { cle: "abattement", op: "−", montant: Math.round(r.membres.reduce((t, m) => t + m.deduction, 0)), libelle: "Abattement de 10 %" },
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

const DUREE = 450;

// Le montant défile de l'ancienne valeur à la nouvelle ; les lecteurs d'écran n'entendent que la valeur finale.
function Defilant({ valeur }: { valeur: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const affiche = useRef(valeur);
  // Texte écrit une seule fois par React : l'animation le pilote ensuite
  const [initiale] = useState(valeur);
  useEffect(() => {
    const el = ref.current;
    const depart = affiche.current;
    if (!el || depart === valeur) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      affiche.current = valeur;
      el.textContent = eur(valeur);
      el.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const pas = (t: number) => {
      const p = Math.min(1, (t - t0) / DUREE);
      affiche.current = p < 1 ? depart + (valeur - depart) * (1 - (1 - p) ** 3) : valeur;
      el.textContent = eur(affiche.current);
      if (p < 1) raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [valeur]);
  return (
    <>
      <span className="sr-only">{eur(valeur)}</span>
      <span ref={ref} aria-hidden>{eur(initiale)}</span>
    </>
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
