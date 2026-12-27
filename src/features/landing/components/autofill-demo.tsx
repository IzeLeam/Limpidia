"use client";
import { useEffect, useRef, useState } from "react";

import { useScene } from "./mascot-director";

const ROWS = [
  { vaultKey: "situation", code: "", label: "Situation", value: "Pacsés" },
  { vaultKey: "enfants", code: "0CF", label: "Enfants à charge", value: "2" },
  { vaultKey: "salaires", code: "1AJ", label: "Salaires", value: "42 000 €" },
  { vaultKey: "garde", code: "7GA", label: "Frais de garde", value: "2 300 €" },
  { vaultKey: "dons", code: "7UF", label: "Dons", value: "150 €" },
];
const CADENCE = 550; // ms par case

const Trait = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <path d={d} />
  </svg>
);

// L'extension à venir, dans un navigateur dessiné. Le membre clique ; les cases se remplissent seules.
export function AutofillDemo() {
  const zone = useRef<HTMLDivElement>(null);
  const [isOpen, setOuvert] = useState(true);
  const [filledRows, setRemplies] = useState(ROWS.length);
  const [inProgress, setEnCours] = useState(false);
  const fini = filledRows === ROWS.length;

  useEffect(() => {
    if (!inProgress) return;
    const t = setTimeout(() => {
      setRemplies(filledRows + 1);
      if (filledRows + 1 >= ROWS.length) setEnCours(false);
    }, CADENCE);
    return () => clearTimeout(t);
  }, [inProgress, filledRows]);

  const clearQuestion = () => {
    setEnCours(false);
    setRemplies(0);
  };
  const fill = () => {
    setRemplies(0);
    setEnCours(true);
  };

  useScene(zone, async (a) => {
    clearQuestion();
    setOuvert(false);
    await a.wait(500);
    await a.goTo(".ext-bouton");
    a.press();
    setOuvert(true);
    await a.wait(700);
    await a.goTo(".ext-panneau button");
    a.press();
    fill();
    await a.wait(500);
    // Elle a fait sa part : elle regarde la page se remplir
    a.stroll('[data-champ="enfants"]');
    await a.wait(CADENCE * ROWS.length + 600);
    await a.goTo(".site-suivant");
    a.press();
    await a.wait(500);
    a.stroll('[data-champ="garde"]');
    await a.wait(5000);
  });

  return (
    <div className="navigateur entre" ref={zone}>
      <div className="nav-onglets" aria-hidden>
        <span className="nav-onglet">
          <i />
          Déclarer mes revenus
          <Trait d="m5 5 6 6M11 5l-6 6" />
        </span>
        <Trait d="M8 3.5v9M3.5 8h9" />
        <span className="nav-fenetre">
          <Trait d="M3 8.5h10" />
          <Trait d="M4 4h8v8H4z" />
          <Trait d="m4 4 8 8M12 4l-8 8" />
        </span>
      </div>
      <div className="nav-barre">
        <span className="nav-fleches" aria-hidden>
          <Trait d="M13 8H3.5M7.5 4l-4 4 4 4" />
          <Trait d="M3 8h9.5M8.5 4l4 4-4 4" />
          <Trait d="M12.5 8a4.5 4.5 0 1 1-1.4-3.2M11.5 2.5v2.7H8.8" />
        </span>
        <span className="nav-adresse">
          <Trait d="M4.5 7.5h7v5h-7zM6 7.5V5.7a2 2 0 0 1 4 0v1.8" />
          cfspart.impots.gouv.fr
        </span>
        <button
          type="button"
          className="ext-bouton"
          aria-expanded={isOpen}
          aria-label="Extension Limpidia"
          onClick={() => setOuvert(!isOpen)}
        >
          <span className="monogram" aria-hidden />
        </button>
        <span className="nav-menu" aria-hidden>
          <Trait d="M8 3.5v.01M8 8v.01M8 12.5v.01" />
        </span>
      </div>
      <div className="nav-page">
        <div className="site">
          <ol className="site-etapes" aria-hidden>
            <li>Foyer</li>
            <li>Revenus et charges</li>
            <li>Résumé</li>
            <li>Signature</li>
          </ol>
          <p className="site-titre">Vos revenus et vos charges</p>
          <dl>
            {ROWS.map((l, i) => (
              <div
                key={l.vaultKey}
                data-champ={l.vaultKey}
                className={i < filledRows ? "rempli" : inProgress && i === filledRows ? "vise" : ""}
              >
                <dt>{l.label}</dt>
                <dd>
                  {l.code && <span className="site-code">{l.code}</span>}
                  <span className="site-champ">
                    <span>{l.value.replace(/\s€/, "")}</span>
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="site-actions" aria-hidden>
            <span>Précédent</span>
            <span className="site-suivant">Suivant</span>
          </p>
        </div>
        <div className="ext-panneau" data-ouvert={isOpen || undefined} inert={!isOpen}>
          <span className="wordmark" role="img" aria-label="Limpidia" />
          <p>
            {fini
              ? "Tout est rempli. Relisez avant de signer."
              : inProgress
                ? "Remplissage en cours…"
                : "Votre dossier est prêt à reporter."}
          </p>
          <div className="ext-jauge" aria-hidden>
            <i style={{ scale: `${filledRows / ROWS.length} 1` }} />
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={fini ? clearQuestion : fill}
            disabled={inProgress}
          >
            {fini ? "Recommencer" : "Remplir la page"}
          </button>
        </div>
      </div>
    </div>
  );
}
