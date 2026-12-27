"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { AnimatedAmount } from "@/components/ui/animated-amount";
import { RangeSlider } from "@/components/ui/range-slider";
import { Stepper } from "@/components/ui/stepper";
import {
  QUESTIONS,
  clearInvalidAnswers,
  questionCodes,
  questionEffects,
  checklistItems,
  activeQuestions,
  isAnswered,
  answerText,
  clearQuestion,
  type Field,
  type Choices,
  type Option,
  type Question,
} from "@/features/guide/questions";
import { Mascot } from "@/features/mascot/components/mascot";
import { SpeechBubble } from "@/features/mascot/components/speech-bubble";
import {
  INTEGER_BOXES,
  emptyIfZero,
  parseAmount,
  type TaxResult,
  type Answers,
  type Validation,
} from "@/features/tax-form/model";
import { EstimateNotes } from "@/features/tax-statement/components/estimate-notes";
import { cn } from "@/lib/cn";
import { formatEuros } from "@/lib/format";

// Où en est le guide, par membre et sur cet appareil. Seul le numéro de l'étape est gardé, en clair : une question
// tirée de la liste (dons, syndicat…) est notée « liste » pour ne rien dire des réponses, qui restent chiffrées.
const guideStorageKey = (userId: string) => `limpidia-guide-${userId}`;
export function readGuideProgress(userId: string): { isOpen: boolean; stepId: string } | null {
  try {
    return JSON.parse(localStorage.getItem(guideStorageKey(userId)) ?? "null");
  } catch {
    return null;
  }
}
export function saveGuideProgress(userId: string, isOpen: boolean, stepId?: string) {
  try {
    localStorage.setItem(
      guideStorageKey(userId),
      JSON.stringify({ isOpen, stepId: stepId ?? readGuideProgress(userId)?.stepId }),
    );
  } catch {
    // Stockage refusé par le navigateur : le guide repartira de la première question
  }
}

const END = "fin";
const MAX_CHILDREN = 9;
const MAX_WAGE = 120000;

export function Guide({
  s,
  onAnswersChange,
  validation,
  userId,
  statusIndicator,
  onClose,
}: {
  s: Answers;
  onAnswersChange: (s: Answers) => void;
  validation: Validation;
  userId: string;
  statusIndicator: ReactNode;
  onClose: () => void;
}) {
  const [checkedItems, setCoches] = useState(() =>
    QUESTIONS.filter((q) => q.item && isAnswered(s, q)).map((q) => q.id),
  );
  const [choices, setChoix] = useState<Choices>({});
  const [skipped, setPlusTard] = useState<string[]>([]);
  const questions = activeQuestions(s, checkedItems, choices);
  const [stepId, setIci] = useState(() => {
    const note = readGuideProgress(userId)?.stepId;
    return questions.some((q) => q.id === note) ? note! : questions[0].id;
  });
  const [goingBack, setRecule] = useState(false);
  const uncheckedAnswers = useRef<Answers>({});
  const timer = useRef(0);
  const scene = useRef<HTMLFormElement>(null);

  const index =
    stepId === END
      ? questions.length
      : Math.max(
          0,
          questions.findIndex((q) => q.id === stepId),
        );
  const q: Question | undefined = questions[index];
  // En nombre d'étapes. Celle en cours est entamée d'un cinquième : la progression n'est jamais vide, et n'est pleine qu'à la fin
  const pas = q ? index + 0.2 : questions.length;
  const r = validation.result;
  const hasError = !!q && questionCodes(q).some((c) => validation.errors[c]);

  useEffect(
    () => saveGuideProgress(userId, true, q ? (q.item ? "liste" : q.id) : questions[0].id),
    [userId, q, questions],
  );
  useEffect(() => () => clearTimeout(timer.current), []);

  // À chaque question, le curseur se place dans le premier montant ; sur un écran tactile, le titre prend le focus
  // pour ne pas ouvrir le clavier sans qu'on l'ait demandé.
  const premiere = useRef(stepId);
  useEffect(() => {
    if (premiere.current === stepId) return;
    premiere.current = "";
    const field =
      matchMedia("(pointer: fine)").matches &&
      scene.current?.querySelector<HTMLInputElement>("input[inputmode]");
    (field || scene.current?.querySelector<HTMLElement>("h1"))?.focus({ preventScroll: true });
    scrollTo({ top: 0 });
  }, [stepId]);

  const aller = (id: string) => {
    clearTimeout(timer.current);
    const target = id === END ? questions.length : questions.findIndex((x) => x.id === id);
    setRecule(target >= 0 && target < index);
    setIci(id);
  };
  // Les réponses viennent en argument : elles ne sont pas encore dans l'état au moment d'avancer
  const advance = (n = s, c = choices) => {
    if (!q) return;
    const accordee = clearInvalidAnswers(n, q);
    onAnswersChange(accordee);
    const suite = activeQuestions(accordee, checkedItems, c);
    aller(suite[suite.findIndex((x) => x.id === q.id) + 1]?.id ?? END);
  };
  const select = (o: Option) => {
    const n = { ...s, ...o.answers };
    const c = { ...choices, [q!.id]: o.id };
    onAnswersChange(n);
    setChoix(c);
    setPlusTard((l) => l.filter((id) => id !== q!.id));
    clearTimeout(timer.current);
    // Le temps de voir son choix se marquer ; une option à lire attend « Continuer »
    if (!o.note) timer.current = window.setTimeout(() => advance(n, c), 420);
  };
  const toggleItem = (x: Question, oui: boolean) => {
    if (oui) {
      setCoches((l) => [...l, x.id]);
      onAnswersChange({
        ...s,
        ...Object.fromEntries(
          questionCodes(x)
            .filter((c) => c in uncheckedAnswers.current)
            .map((c) => [c, uncheckedAnswers.current[c]]),
        ),
      });
    } else {
      // Décocher retire les montants du calcul, recocher les rend
      for (const c of questionCodes(x)) uncheckedAnswers.current[c] = s[c];
      setCoches((l) => l.filter((id) => id !== x.id));
      onAnswersChange(clearQuestion(s, x));
    }
  };
  // Passer une question à chiffre la garde pour la fin, dans « À compléter »
  const passer = () => {
    if (q!.where) setPlusTard((l) => [...l.filter((id) => id !== q!.id), q!.id]);
    advance(hasError ? clearQuestion(s, q!) : s);
  };
  const onChange = (code: string, v: string) => {
    onAnswersChange({ ...s, [code]: v });
    setPlusTard((l) => l.filter((id) => id !== q!.id));
  };

  const vues = questions.filter(
    (x, i) => x.id !== "liste" && (isAnswered(s, x) || (x.options && i < index)),
  );
  const rows = questionEffects(s, vues).map((effect, i) => ({ q: vues[i], effect }));
  const visible = index > 0 || vues.some((x) => x.id !== "familyStatus"); // l'impôt s'affiche dès la question du salaire
  const selectedNote = q?.options?.find((o) => o.id === choices[q.id])?.note;

  return (
    <div className="guide" style={{ "--avancee": pas / questions.length } as CSSProperties}>
      {/* Le ruban de la charte sert de progression : il se trace à mesure des réponses */}
      <div className="guide-ruban" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/watermark.svg" alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/watermark.svg" alt="" className="trace" />
      </div>

      <div className="guide-tete">
        <button
          type="button"
          className="btn btn-quiet"
          disabled={index === 0}
          onClick={() => aller(questions[index - 1].id)}
        >
          <svg viewBox="0 0 12 12" aria-hidden>
            <path d="M7.5 2.5 4 6l3.5 3.5" />
          </svg>
          Retour
        </button>
        {/* Un trait par question, pour compter ce qui reste ; seule l'étape en cours est nommée */}
        <div
          className="guide-rail"
          style={{ "--pas": pas } as CSSProperties}
          role="progressbar"
          aria-label="Avancement du guide"
          aria-valuemin={0}
          aria-valuemax={questions.length}
          aria-valuenow={index}
          aria-valuetext={q ? `Étape ${index + 1} sur ${questions.length} : ${q.name}` : "Terminé"}
        >
          {questions.map((x, i) => (
            <span key={x.id} style={{ "--i": i } as CSSProperties}>
              {i === index && (
                <em data-droite={i >= questions.length / 2 || undefined}>{x.name}</em>
              )}
            </span>
          ))}
        </div>
        <span className="guide-statut">{statusIndicator}</span>
        <button type="button" className="btn" onClick={onClose}>
          {q ? "Finir plus tard" : "Fermer"}
        </button>
      </div>

      <div className="guide-corps">
        <form
          key={stepId}
          ref={scene}
          className="guide-scene"
          data-recule={goingBack || undefined}
          noValidate
          autoComplete="off"
          onSubmit={(e) => {
            e.preventDefault();
            if (!hasError) advance();
          }}
          // Le titre a le focus quand rien n'est à taper : Entrée y fait avancer aussi
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.target as HTMLElement).tagName === "H1" && q) {
              e.preventDefault();
              advance();
            }
          }}
        >
          {q ? (
            <>
              <h1 tabIndex={-1}>
                {q.title({
                  incomeYear: validation.p.incomeYear,
                  couple: s.familyStatus === "M" || s.familyStatus === "O",
                })}
              </h1>
              {/* La mascotte dit l'essentiel ; où trouver le chiffre vient à la demande */}
              {(q.help ?? q.where) && (
                <div className="guide-mot">
                  <Mascot />
                  <SpeechBubble className="flex-initial text-[1.0625rem]">
                    <p>{q.help ?? q.where}</p>
                    {q.help && q.where && (
                      <details>
                        <summary>Où trouver ce chiffre ?</summary>
                        <p>{q.where}</p>
                      </details>
                    )}
                  </SpeechBubble>
                </div>
              )}

              {q.options && (
                <div className="guide-options">
                  {/* La réponse du dossier est déjà marquée ; la toucher la confirme et avance, comme les autres */}
                  {q.options.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      aria-pressed={answerText(s, q, choices) === o.label}
                      onClick={() => select(o)}
                    >
                      <span>{o.label}</span>
                    </button>
                  ))}
                </div>
              )}
              {selectedNote && (
                <p className="guide-note" role="status">
                  {selectedNote}
                </p>
              )}

              {q.id === "liste" && (
                <div className="guide-liste">
                  {checklistItems(s, choices).map((x) => (
                    <label key={x.id}>
                      <input
                        type="checkbox"
                        checked={checkedItems.includes(x.id)}
                        onChange={(e) => toggleItem(x, e.target.checked)}
                      />
                      <svg viewBox="0 0 20 20" aria-hidden>
                        <path d="m4.5 10.5 4 4 7.5-9" />
                      </svg>
                      <span>{x.item}</span>
                      {isAnswered(s, x) && <em className="numeral">{answerText(s, x)}</em>}
                    </label>
                  ))}
                </div>
              )}

              {q.fields && (
                <div className="guide-champs" data-seul={q.fields.length === 1 || undefined}>
                  {q.fields
                    .filter((c) => !c.when || c.when(s))
                    .map((c) => (
                      <GuideField
                        key={c.code}
                        field={c}
                        value={String(s[c.code])}
                        error={validation.errors[c.code]}
                        slider={q.slider}
                        onChange={(v) => onChange(c.code, v)}
                      />
                    ))}
                </div>
              )}
              <div className="guide-actions">
                <button type="submit" className="btn btn-primary" disabled={hasError}>
                  Continuer
                </button>
                <button type="button" className="btn" onClick={passer}>
                  Passer
                </button>
              </div>
            </>
          ) : (
            <Fin
              r={r}
              taxYear={String(s.taxYear)}
              provisional={validation.texts.taxYear}
              preleve={r !== null && r.withheldTax + r.instalmentsPaid > 0}
              missing={questions.filter((x) => skipped.includes(x.id))}
              aller={aller}
              onClose={onClose}
            />
          )}
        </form>

        <aside className="guide-releve" data-fin={!q || undefined} aria-label="Votre relevé">
          {q &&
            (visible ? (
              <div className="guide-total" aria-live="polite">
                {r ? (
                  <>
                    <div className="net numeral">
                      <AnimatedAmount value={Math.abs(r.netTax)} />
                    </div>
                    <p>{label(r)}</p>
                    {r.withheldTax + r.instalmentsPaid > 0 && <p className="solde">{balance(r)}</p>}
                  </>
                ) : (
                  <p>Le calcul reprendra une fois le montant corrigé.</p>
                )}
              </div>
            ) : (
              <p className="guide-attente">
                Votre relevé s&apos;écrira ici, réponse après réponse.
              </p>
            ))}
          {!q && <h2 className="heading">Ce qui compose ce montant</h2>}
          <ol>
            {rows.map(({ q: x, effect }) => (
              <li key={x.id} aria-current={x.id === stepId ? "step" : undefined}>
                <button type="button" onClick={() => aller(x.id)} title="Modifier cette réponse">
                  <span>{x.name}</span>
                  <span className={cn("effet numeral", effect && effect < 0 && "favorable")}>
                    {effect
                      ? `${effect < 0 ? "−" : "+"} ${formatEuros(Math.abs(effect))}`
                      : effect === 0 && x.item && <small>sans effet</small>}
                  </span>
                  <small>{answerText(s, x, choices)}</small>
                </button>
              </li>
            ))}
          </ol>
        </aside>
      </div>

      {/* Petits écrans : le relevé attend la fin, l'impôt reste en vue */}
      {q && visible && r && (
        <div className="guide-barre" aria-hidden>
          <span>{label(r)}</span>
          <strong className="numeral">
            <AnimatedAmount value={Math.abs(r.netTax)} />
          </strong>
        </div>
      )}
    </div>
  );
}

const label = (r: TaxResult) =>
  r.netTax < 0 ? "Crédits d'impôt restitués" : `Impôt ${r.taxYear} estimé`;
const balance = (r: TaxResult) =>
  r.balance >= 0
    ? `Reste à payer : ${formatEuros(r.balance)}`
    : `Remboursement attendu : ${formatEuros(-r.balance)}`;

// « 35000 » s'affiche « 35 000 » ; le curseur de texte garde sa place, comptée depuis la droite
const gross = (t: string) => t.replace(/[^\d,.]/g, "");
const grouper = (t: string) => t.replace(/^\d+/, (e) => e.replace(/\B(?=(\d{3})+$)/g, "\u202f"));

function GuideField({
  field,
  value,
  error,
  slider,
  onChange,
}: {
  field: Field;
  value: string;
  error?: string;
  slider?: boolean;
  onChange: (v: string) => void;
}) {
  const id = `g-${field.code}`;
  const n = parseAmount(value) || 0;
  const name = (
    <>
      {field.label} <span className="code">case {field.code}</span>
    </>
  );
  if (INTEGER_BOXES.includes(field.code)) {
    return (
      <div className="guide-champ guide-nombre">
        <span>{name}</span>
        <Stepper
          value={n}
          max={MAX_CHILDREN}
          name={field.label}
          decrementLabel={`En retirer : ${field.label}`}
          incrementLabel={`En ajouter : ${field.label}`}
          onChange={(v) => onChange(emptyIfZero(String(v)))}
          className="compteur"
        />
        {error && (
          <p className="err" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
  return (
    <div className="guide-champ">
      <label htmlFor={id}>{name}</label>
      <div className={cn("guide-montant", slider && "glissiere")}>
        <input
          id={id}
          inputMode="decimal"
          maxLength={14}
          className="numeral"
          value={grouper(gross(value))}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
          onFocus={(e) => e.target.select()}
          onBlur={() => emptyIfZero(value) !== value && onChange("")}
          onChange={(e) => {
            const el = e.target;
            const after = gross(el.value.slice(el.selectionStart ?? el.value.length)).length;
            const v = gross(el.value);
            // Écrit avant React, qui ne touche pas un champ déjà à la bonne valeur : le curseur reste où on le met
            el.value = grouper(v);
            let i = el.value.length;
            for (let vus = 0; vus < after; i--) if (gross(el.value[i - 1])) vus++;
            if (i > 0 && !gross(el.value[i - 1])) i--; // devant l'espace, qu'un effacement puisse continuer
            el.setSelectionRange(i, i);
            onChange(v);
          }}
        />
        <span className="numeral" aria-hidden>
          €
        </span>
        {slider && (
          <RangeSlider
            value={n}
            max={MAX_WAGE}
            step={500}
            label={`${field.label}, au curseur`}
            onChange={(v) => onChange(emptyIfZero(String(v)))}
          />
        )}
      </div>
      {error && (
        <p className="err" id={`${id}-err`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function Fin({
  r,
  taxYear,
  provisional,
  preleve,
  missing,
  aller,
  onClose,
}: {
  r: TaxResult | null;
  taxYear: string;
  provisional: string;
  preleve: boolean;
  missing: Question[];
  aller: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <>
      <h1 tabIndex={-1}>
        {r && r.netTax < 0
          ? "On vous doit de l'argent"
          : r && Math.round(r.netTax) === 0
            ? "Pas d'impôt sur le revenu"
            : "Voilà votre impôt"}
      </h1>
      {r ? (
        <div className="guide-resultat">
          <div className="net numeral">
            <AnimatedAmount value={Math.abs(r.netTax)} from={0} />
          </div>
          <p>
            {r.netTax < 0
              ? `de crédits d'impôt restitués en ${taxYear}`
              : `d'impôt sur le revenu estimé pour ${taxYear}`}
            {Math.round(r.netTax) > 0 && `, soit ${formatEuros(r.netTax / 12)} par mois en moyenne`}
            .
          </p>
          {preleve && (
            <p className={r.balance < 0 ? "favorable" : undefined}>
              <strong>{balance(r)}</strong>
            </p>
          )}
          {r.socialLevies > 0 && (
            <p>
              S&apos;y ajoutent {formatEuros(r.socialLevies)} de prélèvements sociaux sur vos loyers
              et placements.
            </p>
          )}
          {provisional && <p className="guide-prudence">{provisional}</p>}
          <EstimateNotes r={r} className="guide-prudence" />
        </div>
      ) : (
        <p className="guide-aide">
          Un montant du dossier est à corriger avant de pouvoir calculer l&apos;impôt. Il y est
          signalé.
        </p>
      )}

      {missing.length > 0 && (
        <div className="guide-manque">
          <h2 className="heading">À compléter quand vous aurez les chiffres</h2>
          {missing.map((x) => (
            <button key={x.id} type="button" onClick={() => aller(x.id)}>
              <span>{x.name}</span>
              <span className="text-link">Compléter</span>
              <small>{x.where}</small>
            </button>
          ))}
        </div>
      )}

      <div className="guide-actions">
        <button type="button" className="btn btn-primary" onClick={onClose}>
          Ouvrir mon dossier
        </button>
        {r && (
          <Link href="/comparaisons" className="btn" onClick={onClose}>
            Tester une idée
          </Link>
        )}
      </div>
    </>
  );
}
