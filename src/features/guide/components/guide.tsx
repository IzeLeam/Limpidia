"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { ENTIERS, emptyIfZero, eur, lire, type Resultat, type Saisie, type Validation } from "@/features/tax-form/model";
import {
  QUESTIONS, accorder, codesDe, effets, lignesListe, parcours, remplie, reponse, vider,
  type Champ, type Choix, type Option, type Question,
} from "@/features/guide/questions";
import { Compteur } from "@/components/ui/stepper";
import { Defilant } from "@/components/ui/animated-amount";
import { Mascotte } from "@/features/mascot/components/mascot";
import { Reperes } from "@/features/tax-statement/components/estimate-notes";

// Où en est le guide, par membre et sur cet appareil. Seul le numéro de l'étape est gardé, en clair : une question
// tirée de la liste (dons, syndicat…) est notée « liste » pour ne rien dire des réponses, qui restent chiffrées.
const cleGuide = (userId: string) => `limpidia-guide-${userId}`;
export function lireGuide(userId: string): { ouvert: boolean; ici: string } | null {
  try {
    return JSON.parse(localStorage.getItem(cleGuide(userId)) ?? "null");
  } catch {
    return null;
  }
}
export function noterGuide(userId: string, ouvert: boolean, ici?: string) {
  try {
    localStorage.setItem(cleGuide(userId), JSON.stringify({ ouvert, ici: ici ?? lireGuide(userId)?.ici }));
  } catch {
    // Stockage refusé par le navigateur : le guide repartira de la première question
  }
}

const FIN = "fin";
const MAX_ENFANTS = 9;
const SALAIRE_MAX = 120000;

export function Guide({ s, modifier, validation, userId, statut, fermer }: {
  s: Saisie;
  modifier: (s: Saisie) => void;
  validation: Validation;
  userId: string;
  statut: ReactNode;
  fermer: () => void;
}) {
  const [coches, setCoches] = useState(() => QUESTIONS.filter((q) => q.item && remplie(s, q)).map((q) => q.id));
  const [choix, setChoix] = useState<Choix>({});
  const [plusTard, setPlusTard] = useState<string[]>([]);
  const questions = parcours(s, coches, choix);
  const [ici, setIci] = useState(() => {
    const note = lireGuide(userId)?.ici;
    return questions.some((q) => q.id === note) ? note! : questions[0].id;
  });
  const [recule, setRecule] = useState(false);
  const decochees = useRef<Saisie>({});
  const minuterie = useRef(0);
  const scene = useRef<HTMLFormElement>(null);

  const rang = ici === FIN ? questions.length : Math.max(0, questions.findIndex((q) => q.id === ici));
  const q: Question | undefined = questions[rang];
  // En nombre d'étapes. Celle en cours est entamée d'un cinquième : la progression n'est jamais vide, et n'est pleine qu'à la fin
  const pas = q ? rang + 0.2 : questions.length;
  const r = validation.resultat;
  const enErreur = !!q && codesDe(q).some((c) => validation.erreurs[c]);

  useEffect(() => noterGuide(userId, true, q ? (q.item ? "liste" : q.id) : questions[0].id), [userId, q, questions]);
  useEffect(() => () => clearTimeout(minuterie.current), []);

  // À chaque question, le curseur se place dans le premier montant ; sur un écran tactile, le titre prend le focus
  // pour ne pas ouvrir le clavier sans qu'on l'ait demandé.
  const premiere = useRef(ici);
  useEffect(() => {
    if (premiere.current === ici) return;
    premiere.current = "";
    const champ = matchMedia("(pointer: fine)").matches && scene.current?.querySelector<HTMLInputElement>("input[inputmode]");
    (champ || scene.current?.querySelector<HTMLElement>("h1"))?.focus({ preventScroll: true });
    scrollTo({ top: 0 });
  }, [ici]);

  const aller = (id: string) => {
    clearTimeout(minuterie.current);
    const cible = id === FIN ? questions.length : questions.findIndex((x) => x.id === id);
    setRecule(cible >= 0 && cible < rang);
    setIci(id);
  };
  // Les réponses viennent en argument : elles ne sont pas encore dans l'état au moment d'avancer
  const avancer = (n = s, c = choix) => {
    if (!q) return;
    const accordee = accorder(n, q);
    modifier(accordee);
    const suite = parcours(accordee, coches, c);
    aller(suite[suite.findIndex((x) => x.id === q.id) + 1]?.id ?? FIN);
  };
  const choisir = (o: Option) => {
    const n = { ...s, ...o.ecrit };
    const c = { ...choix, [q!.id]: o.id };
    modifier(n);
    setChoix(c);
    setPlusTard((l) => l.filter((id) => id !== q!.id));
    clearTimeout(minuterie.current);
    // Le temps de voir son choix se marquer ; une option à lire attend « Continuer »
    if (!o.note) minuterie.current = window.setTimeout(() => avancer(n, c), 420);
  };
  const cocher = (x: Question, oui: boolean) => {
    if (oui) {
      setCoches((l) => [...l, x.id]);
      modifier({ ...s, ...Object.fromEntries(codesDe(x).filter((c) => c in decochees.current).map((c) => [c, decochees.current[c]])) });
    } else {
      // Décocher retire les montants du calcul, recocher les rend
      for (const c of codesDe(x)) decochees.current[c] = s[c];
      setCoches((l) => l.filter((id) => id !== x.id));
      modifier(vider(s, x));
    }
  };
  // Passer une question à chiffre la garde pour la fin, dans « À compléter »
  const passer = () => {
    if (q!.ou) setPlusTard((l) => [...l.filter((id) => id !== q!.id), q!.id]);
    avancer(enErreur ? vider(s, q!) : s);
  };
  const changer = (code: string, v: string) => {
    modifier({ ...s, [code]: v });
    setPlusTard((l) => l.filter((id) => id !== q!.id));
  };

  const vues = questions.filter((x, i) => x.id !== "liste" && (remplie(s, x) || (x.options && i < rang)));
  const lignes = effets(s, vues).map((effet, i) => ({ q: vues[i], effet }));
  const visible = rang > 0 || vues.some((x) => x.id !== "situation"); // l'impôt s'affiche dès la question du salaire
  const noteChoisie = q?.options?.find((o) => o.id === choix[q.id])?.note;

  return (
    <div className="guide" style={{ "--avancee": pas / questions.length } as CSSProperties}>
      {/* Le ruban de la charte sert de progression : il se trace à mesure des réponses */}
      <div className="guide-ruban" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/filigrane.svg" alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/filigrane.svg" alt="" className="trace" />
      </div>

      <div className="guide-tete">
        <button type="button" className="btn btn-quiet" disabled={rang === 0} onClick={() => aller(questions[rang - 1].id)}>
          <svg viewBox="0 0 12 12" aria-hidden><path d="M7.5 2.5 4 6l3.5 3.5" /></svg>Retour
        </button>
        {/* Un trait par question, pour compter ce qui reste ; seule l'étape en cours est nommée */}
        <div className="guide-rail" style={{ "--pas": pas } as CSSProperties} role="progressbar" aria-label="Avancement du guide" aria-valuemin={0} aria-valuemax={questions.length}
          aria-valuenow={rang} aria-valuetext={q ? `Étape ${rang + 1} sur ${questions.length} : ${q.nom}` : "Terminé"}>
          {questions.map((x, i) => (
            <span key={x.id} style={{ "--i": i } as CSSProperties}>
              {i === rang && <em data-droite={i >= questions.length / 2 || undefined}>{x.nom}</em>}
            </span>
          ))}
        </div>
        <span className="guide-statut">{statut}</span>
        <button type="button" className="btn" onClick={fermer}>{q ? "Finir plus tard" : "Fermer"}</button>
      </div>

      <div className="guide-corps">
        <form
          key={ici}
          ref={scene}
          className="guide-scene"
          data-recule={recule || undefined}
          noValidate
          autoComplete="off"
          onSubmit={(e) => { e.preventDefault(); if (!enErreur) avancer(); }}
          // Le titre a le focus quand rien n'est à taper : Entrée y fait avancer aussi
          onKeyDown={(e) => { if (e.key === "Enter" && (e.target as HTMLElement).tagName === "H1" && q) { e.preventDefault(); avancer(); } }}
        >
          {q ? (
            <>
              <h1 tabIndex={-1}>{q.titre({ revenus: validation.p.revenus, couple: s.situation === "M" || s.situation === "O" })}</h1>
              {/* La mascotte dit l'essentiel ; où trouver le chiffre vient à la demande */}
              {(q.aide ?? q.ou) && (
                <div className="guide-mot">
                  <Mascotte />
                  <div className="explication">
                    <p>{q.aide ?? q.ou}</p>
                    {q.aide && q.ou && <details><summary>Où trouver ce chiffre ?</summary><p>{q.ou}</p></details>}
                  </div>
                </div>
              )}

              {q.options && (
                <div className="guide-options">
                  {/* La réponse du dossier est déjà marquée ; la toucher la confirme et avance, comme les autres */}
                  {q.options.map((o) => (
                    <button key={o.id} type="button" aria-pressed={reponse(s, q, choix) === o.label} onClick={() => choisir(o)}><span>{o.label}</span></button>
                  ))}
                </div>
              )}
              {noteChoisie && <p className="guide-note" role="status">{noteChoisie}</p>}

              {q.id === "liste" && (
                <div className="guide-liste">
                  {lignesListe(s, choix).map((x) => (
                    <label key={x.id}>
                      <input type="checkbox" checked={coches.includes(x.id)} onChange={(e) => cocher(x, e.target.checked)} />
                      <svg viewBox="0 0 20 20" aria-hidden><path d="m4.5 10.5 4 4 7.5-9" /></svg>
                      <span>{x.item}</span>
                      {remplie(s, x) && <em className="chiffre">{reponse(s, x)}</em>}
                    </label>
                  ))}
                </div>
              )}

              {q.champs && (
                <div className="guide-champs" data-seul={q.champs.length === 1 || undefined}>
                  {q.champs.filter((c) => !c.si || c.si(s)).map((c) => (
                    <ChampGuide key={c.code} champ={c} valeur={String(s[c.code])} erreur={validation.erreurs[c.code]} curseur={q.curseur} changer={(v) => changer(c.code, v)} />
                  ))}
                </div>
              )}
              <div className="guide-actions">
                <button type="submit" className="btn btn-primary" disabled={enErreur}>Continuer</button>
                <button type="button" className="btn" onClick={passer}>Passer</button>
              </div>
            </>
          ) : (
            <Fin r={r} annee={String(s.annee)} provisoire={validation.textes.annee} preleve={r !== null && r.retenues + r.acomptes > 0}
              manque={questions.filter((x) => plusTard.includes(x.id))} aller={aller} fermer={fermer} />
          )}
        </form>

        <aside className="guide-releve" data-fin={!q || undefined} aria-label="Votre relevé">
          {q && (visible ? (
            <div className="guide-total" aria-live="polite">
              {r ? (
                <>
                  <div className="net chiffre"><Defilant valeur={Math.abs(r.impotNet)} /></div>
                  <p>{libelle(r)}</p>
                  {r.retenues + r.acomptes > 0 && <p className="solde">{solde(r)}</p>}
                </>
              ) : <p>Le calcul reprendra une fois le montant corrigé.</p>}
            </div>
          ) : <p className="guide-attente">Votre relevé s&apos;écrira ici, réponse après réponse.</p>)}
          {!q && <h2 className="titre">Ce qui compose ce montant</h2>}
          <ol>
            {lignes.map(({ q: x, effet }) => (
              <li key={x.id} aria-current={x.id === ici ? "step" : undefined}>
                <button type="button" onClick={() => aller(x.id)} title="Modifier cette réponse">
                  <span>{x.nom}</span>
                  <span className={`effet chiffre${effet && effet < 0 ? " favorable" : ""}`}>{effet ? `${effet < 0 ? "−" : "+"} ${eur(Math.abs(effet))}` : effet === 0 && x.item && <small>sans effet</small>}</span>
                  <small>{reponse(s, x, choix)}</small>
                </button>
              </li>
            ))}
          </ol>
        </aside>
      </div>

      {/* Petits écrans : le relevé attend la fin, l'impôt reste en vue */}
      {q && visible && r && (
        <div className="guide-barre" aria-hidden>
          <span>{libelle(r)}</span>
          <strong className="chiffre"><Defilant valeur={Math.abs(r.impotNet)} /></strong>
        </div>
      )}
    </div>
  );
}

const libelle = (r: Resultat) => (r.impotNet < 0 ? "Crédits d'impôt restitués" : `Impôt ${r.millesime} estimé`);
const solde = (r: Resultat) => (r.solde >= 0 ? `Reste à payer : ${eur(r.solde)}` : `Remboursement attendu : ${eur(-r.solde)}`);

// « 35000 » s'affiche « 35 000 » ; le curseur de texte garde sa place, comptée depuis la droite
const brut = (t: string) => t.replace(/[^\d,.]/g, "");
const grouper = (t: string) => t.replace(/^\d+/, (e) => e.replace(/\B(?=(\d{3})+$)/g, "\u202f"));

function ChampGuide({ champ, valeur, erreur, curseur, changer }: { champ: Champ; valeur: string; erreur?: string; curseur?: boolean; changer: (v: string) => void }) {
  const id = `g-${champ.code}`;
  const n = lire(valeur) || 0;
  const nom = <>{champ.label} <span className="code">case {champ.code}</span></>;
  if (ENTIERS.includes(champ.code)) {
    return (
      <div className="guide-champ guide-nombre">
        <span>{nom}</span>
        <Compteur valeur={n} max={MAX_ENFANTS} nom={champ.label} retirer={`En retirer : ${champ.label}`} ajouter={`En ajouter : ${champ.label}`} changer={(v) => changer(emptyIfZero(String(v)))} />
        {erreur && <p className="err" role="alert">{erreur}</p>}
      </div>
    );
  }
  return (
    <div className="guide-champ">
      <label htmlFor={id}>{nom}</label>
      <div className={`guide-montant${curseur ? " glissiere" : ""}`}>
        <input
          id={id}
          inputMode="decimal"
          maxLength={14}
          className="chiffre"
          value={grouper(brut(valeur))}
          aria-invalid={!!erreur}
          aria-describedby={erreur ? `${id}-err` : undefined}
          onFocus={(e) => e.target.select()}
          onBlur={() => emptyIfZero(valeur) !== valeur && changer("")}
          onChange={(e) => {
            const el = e.target;
            const apres = brut(el.value.slice(el.selectionStart ?? el.value.length)).length;
            const v = brut(el.value);
            // Écrit avant React, qui ne touche pas un champ déjà à la bonne valeur : le curseur reste où on le met
            el.value = grouper(v);
            let i = el.value.length;
            for (let vus = 0; vus < apres; i--) if (brut(el.value[i - 1])) vus++;
            if (i > 0 && !brut(el.value[i - 1])) i--; // devant l'espace, qu'un effacement puisse continuer
            el.setSelectionRange(i, i);
            changer(v);
          }}
        />
        <span className="chiffre" aria-hidden>€</span>
        {curseur && (
          <input type="range" className="curseur" aria-label={`${champ.label}, au curseur`} min={0} max={SALAIRE_MAX} step={500}
            value={Math.min(n, SALAIRE_MAX)} aria-valuetext={eur(n)} onChange={(e) => changer(emptyIfZero(e.target.value))}
            style={{ "--rempli": `${Math.min(100, (n / SALAIRE_MAX) * 100)}%` } as CSSProperties} />
        )}
      </div>
      {erreur && <p className="err" id={`${id}-err`} role="alert">{erreur}</p>}
    </div>
  );
}

function Fin({ r, annee, provisoire, preleve, manque, aller, fermer }: {
  r: Resultat | null; annee: string; provisoire: string; preleve: boolean; manque: Question[]; aller: (id: string) => void; fermer: () => void;
}) {
  return (
    <>
      <h1 tabIndex={-1}>{r && r.impotNet < 0 ? "On vous doit de l'argent" : r && Math.round(r.impotNet) === 0 ? "Pas d'impôt sur le revenu" : "Voilà votre impôt"}</h1>
      {r ? (
        <div className="guide-resultat">
          <div className="net chiffre"><Defilant valeur={Math.abs(r.impotNet)} depuis={0} /></div>
          <p>
            {r.impotNet < 0 ? `de crédits d'impôt restitués en ${annee}` : `d'impôt sur le revenu estimé pour ${annee}`}
            {Math.round(r.impotNet) > 0 && `, soit ${eur(r.impotNet / 12)} par mois en moyenne`}.
          </p>
          {preleve && <p className={r.solde < 0 ? "favorable" : undefined}><strong>{solde(r)}</strong></p>}
          {r.prelevementsSociaux > 0 && <p>S&apos;y ajoutent {eur(r.prelevementsSociaux)} de prélèvements sociaux sur vos loyers et placements.</p>}
          {provisoire && <p className="guide-prudence">{provisoire}</p>}
          <Reperes r={r} className="guide-prudence" />
        </div>
      ) : <p className="guide-aide">Un montant du dossier est à corriger avant de pouvoir calculer l&apos;impôt. Il y est signalé.</p>}

      {manque.length > 0 && (
        <div className="guide-manque">
          <h2 className="titre">À compléter quand vous aurez les chiffres</h2>
          {manque.map((x) => (
            <button key={x.id} type="button" onClick={() => aller(x.id)}>
              <span>{x.nom}</span><span className="lien">Compléter</span>
              <small>{x.ou}</small>
            </button>
          ))}
        </div>
      )}

      <div className="guide-actions">
        <button type="button" className="btn btn-primary" onClick={fermer}>Ouvrir mon dossier</button>
        {r && <Link href="/comparaisons" className="btn" onClick={fermer}>Tester une idée</Link>}
      </div>
    </>
  );
}
