"use client";
import { useEffect, useRef, useState } from "react";
import { useScene } from "@/components/accueil/regie";

const LIGNES = [
  { cle: "situation", code: "", libelle: "Situation", valeur: "Pacsés" },
  { cle: "enfants", code: "0CF", libelle: "Enfants à charge", valeur: "2" },
  { cle: "salaires", code: "1AJ", libelle: "Salaires", valeur: "42 000 €" },
  { cle: "garde", code: "7GA", libelle: "Frais de garde", valeur: "2 300 €" },
  { cle: "dons", code: "7UF", libelle: "Dons", valeur: "150 €" },
];
const CADENCE = 550; // ms par case

const Trait = ({ d }: { d: string }) => <svg viewBox="0 0 16 16" aria-hidden><path d={d} /></svg>;

// L'extension à venir, dans un navigateur dessiné. Le membre clique ; les cases se remplissent seules.
export function Remplissage() {
  const zone = useRef<HTMLDivElement>(null);
  const [ouvert, setOuvert] = useState(true);
  const [remplies, setRemplies] = useState(LIGNES.length);
  const [enCours, setEnCours] = useState(false);
  const fini = remplies === LIGNES.length;

  useEffect(() => {
    if (!enCours) return;
    const t = setTimeout(() => {
      setRemplies(remplies + 1);
      if (remplies + 1 >= LIGNES.length) setEnCours(false);
    }, CADENCE);
    return () => clearTimeout(t);
  }, [enCours, remplies]);

  const vider = () => { setEnCours(false); setRemplies(0); };
  const remplir = () => { setRemplies(0); setEnCours(true); };

  useScene(zone, async (a) => {
    vider();
    setOuvert(false);
    await a.attends(500);
    await a.va(".ext-bouton");
    a.appuie();
    setOuvert(true);
    await a.attends(700);
    await a.va(".ext-panneau button");
    a.appuie();
    remplir();
    await a.attends(500);
    // Elle a fait sa part : elle regarde la page se remplir
    a.flane('[data-champ="enfants"]');
    await a.attends(CADENCE * LIGNES.length + 600);
    await a.va(".site-suivant");
    a.appuie();
    await a.attends(500);
    a.flane('[data-champ="garde"]');
    await a.attends(5000);
  });

  return (
    <div className="navigateur entre" ref={zone}>
      <div className="nav-onglets" aria-hidden>
        <span className="nav-onglet"><i />Déclarer mes revenus<Trait d="m5 5 6 6M11 5l-6 6" /></span>
        <Trait d="M8 3.5v9M3.5 8h9" />
        <span className="nav-fenetre"><Trait d="M3 8.5h10" /><Trait d="M4 4h8v8H4z" /><Trait d="m4 4 8 8M12 4l-8 8" /></span>
      </div>
      <div className="nav-barre">
        <span className="nav-fleches" aria-hidden><Trait d="M13 8H3.5M7.5 4l-4 4 4 4" /><Trait d="M3 8h9.5M8.5 4l4 4-4 4" /><Trait d="M12.5 8a4.5 4.5 0 1 1-1.4-3.2M11.5 2.5v2.7H8.8" /></span>
        <span className="nav-adresse"><Trait d="M4.5 7.5h7v5h-7zM6 7.5V5.7a2 2 0 0 1 4 0v1.8" />cfspart.impots.gouv.fr</span>
        <button type="button" className="ext-bouton" aria-expanded={ouvert} aria-label="Extension Limpidia" onClick={() => setOuvert(!ouvert)}>
          <span className="monogramme" aria-hidden />
        </button>
        <span className="nav-menu" aria-hidden><Trait d="M8 3.5v.01M8 8v.01M8 12.5v.01" /></span>
      </div>
      <div className="nav-page">
        <div className="site">
          <ol className="site-etapes" aria-hidden><li>Foyer</li><li>Revenus et charges</li><li>Résumé</li><li>Signature</li></ol>
          <p className="site-titre">Vos revenus et vos charges</p>
          <dl>
            {LIGNES.map((l, i) => (
              <div key={l.cle} data-champ={l.cle} className={i < remplies ? "rempli" : enCours && i === remplies ? "vise" : ""}>
                <dt>{l.libelle}</dt>
                <dd>{l.code && <span className="site-code">{l.code}</span>}<span className="site-champ"><span>{l.valeur.replace(/\s€/, "")}</span></span></dd>
              </div>
            ))}
          </dl>
          <p className="site-actions" aria-hidden><span>Précédent</span><span className="site-suivant">Suivant</span></p>
        </div>
        <div className="ext-panneau" data-ouvert={ouvert || undefined} inert={!ouvert}>
          <span className="marque" role="img" aria-label="Limpidia" />
          <p>{fini ? "Tout est rempli. Relisez avant de signer." : enCours ? "Remplissage en cours…" : "Votre dossier est prêt à reporter."}</p>
          <div className="ext-jauge" aria-hidden><i style={{ scale: `${remplies / LIGNES.length} 1` }} /></div>
          <button type="button" className="btn btn-primary" onClick={fini ? vider : remplir} disabled={enCours}>{fini ? "Recommencer" : "Remplir la page"}</button>
        </div>
      </div>
    </div>
  );
}
