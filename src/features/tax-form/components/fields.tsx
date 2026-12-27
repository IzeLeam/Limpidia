"use client";
import { createContext, useContext, type ReactNode } from "react";

import { SpeechBubble } from "@/features/mascot/components/speech-bubble";
import { emptyIfZero, type Answers, type AnswerValue } from "@/features/tax-form/answers";
import { type Explanation } from "@/features/tax-form/explanations/explanation";
import { type Validation } from "@/features/tax-form/validation";
import { cn } from "@/lib/cn";

// Valeurs, validation et, pour une comparaison, le dossier de base (les cases qui en diffèrent sont signalées).
// expliquee : la case où la mascotte est venue ; appeler la fait venir, ou repartir si elle y est déjà.
type Context = {
  values: Answers;
  onChange: (code: string, v: AnswerValue) => void;
  validation: Validation;
  base?: Answers;
  explanations: Record<string, Explanation>;
  explainedCode: string | null;
  callMascot: (code: string) => void;
};
const TaxFormContext = createContext<Context | null>(null);
export const TaxFormProvider = TaxFormContext.Provider;

function useField(code: string) {
  const ctx = useContext(TaxFormContext);
  if (!ctx) throw new Error("Champ hors du formulaire");
  const { values, onChange, validation, base } = ctx;
  const disabled = validation.disabledBoxes.has(code);
  return {
    value: values[code],
    onChange: (v: AnswerValue) => onChange(code, v),
    restore: () => base && onChange(code, base[code]),
    disabled,
    error: disabled ? undefined : validation.errors[code],
    notice: disabled ? undefined : validation.notices[code],
    isChanged: base !== undefined && base[code] !== values[code],
    baseValue: base?.[code],
  };
}

const OFFICIAL_CODE = /^\d[A-Z][A-Z0-9]$/;
const Code = ({ code }: { code: string }) =>
  OFFICIAL_CODE.test(code) ? <span className="code">{code}</span> : null;
const describeValue = (v: AnswerValue | undefined) =>
  typeof v === "boolean" ? (v ? "cochée" : "non cochée") : v?.trim() ? v : "vide";

function OriginalValue({ field }: { field: ReturnType<typeof useField> }) {
  if (!field.isChanged) return null;
  return (
    <p className="origine">
      Dossier : {describeValue(field.baseValue)}
      <button type="button" className="retablir" onClick={field.restore}>
        Rétablir
      </button>
    </p>
  );
}

function FieldError({
  code,
  field: { error, notice },
}: {
  code: string;
  field: ReturnType<typeof useField>;
}) {
  return error ? (
    <p className="err" id={`e-${code}`}>
      {error}
    </p>
  ) : (
    <Alerte>{notice}</Alerte>
  );
}

// Le libellé d'une case et son « ? » : la mascotte vient s'y poser, sa bulle s'ouvre par-dessus la page
function WithHelp({ code, children }: { code: string; children: ReactNode }) {
  const { explanations, explainedCode, callMascot } = useContext(TaxFormContext)!;
  const text = explanations[code];
  if (!text) return children;
  const stepId = explainedCode === code;
  return (
    <div className="avec-aide">
      {children}
      <button
        type="button"
        className="appel-aide"
        data-mascot-target
        aria-expanded={stepId}
        aria-controls={stepId ? `x-${code}` : undefined}
        aria-label={OFFICIAL_CODE.test(code) ? `Expliquer la case ${code}` : "Expliquer cette case"}
        onClick={() => callMascot(code)}
      >
        ?
      </button>
      {stepId && (
        <SpeechBubble floating className="explication text-[15px]" id={`x-${code}`}>
          <strong>{text[0]}</strong>
          {text[1]}
        </SpeechBubble>
      )}
    </div>
  );
}

function Entree({
  code,
  integer,
  label,
  maxLength,
  placeholder,
}: {
  code: string;
  integer?: boolean;
  label?: string;
  maxLength?: number;
  placeholder?: string;
}) {
  const c = useField(code);
  return (
    <input
      id={code}
      name={code}
      inputMode={integer ? "numeric" : "decimal"}
      autoComplete="off"
      value={String(c.value ?? "")}
      onFocus={(e) => e.target.select()}
      onBlur={(e) => emptyIfZero(e.target.value) !== e.target.value && c.onChange("")}
      onChange={(e) => c.onChange(e.target.value)}
      disabled={c.disabled}
      maxLength={maxLength ?? 32}
      placeholder={placeholder}
      aria-label={label}
      aria-invalid={c.error ? true : undefined}
      aria-describedby={c.error ? `e-${code}` : undefined}
    />
  );
}

// Montant en euros (ou nombre entier) avec son libellé sur toute la largeur
export function AmountBox({
  code,
  children,
  integer,
}: {
  code: string;
  children: ReactNode;
  integer?: boolean;
}) {
  const c = useField(code);
  return (
    <div className={cn("champ", c.isChanged && "modifie")}>
      <WithHelp code={code}>
        <label htmlFor={code}>
          <Code code={code} />
          {children}
        </label>
      </WithHelp>
      {integer ? (
        <Entree code={code} integer />
      ) : (
        <div className="montant">
          <Entree code={code} />
          <span>€</span>
        </div>
      )}
      <FieldError code={code} field={c} />
      <OriginalValue field={c} />
    </div>
  );
}

// Plusieurs cases côte à côte sous un même libellé (années de naissance, enfants, personnes)
export function FieldPair({
  label,
  fields,
  isYear,
}: {
  label: ReactNode;
  fields: [string, ReactNode][];
  isYear?: boolean;
}) {
  return (
    <div className="champ">
      <WithHelp code={fields[0][0]}>
        <span className="label">{label}</span>
      </WithHelp>
      <div className="deux">
        {fields.map(([code, subLabel]) => (
          <CelluleNommee key={code} code={code} subLabel={subLabel} isYear={isYear} />
        ))}
      </div>
    </div>
  );
}

function CelluleNommee({
  code,
  subLabel,
  isYear,
}: {
  code: string;
  subLabel: ReactNode;
  isYear?: boolean;
}) {
  const c = useField(code);
  return (
    <div className={c.isChanged ? "modifie" : undefined}>
      <label htmlFor={code} className="sous-label">
        <Code code={code} />
        {subLabel}
      </label>
      {isYear ? (
        <Entree code={code} integer maxLength={4} placeholder="aaaa" />
      ) : (
        <div className="montant">
          <Entree code={code} />
          <span>€</span>
        </div>
      )}
      <FieldError code={code} field={c} />
      <OriginalValue field={c} />
    </div>
  );
}

export function CheckboxField({ code, children }: { code: string; children: ReactNode }) {
  const c = useField(code);
  return (
    <>
      <WithHelp code={code}>
        <label className={cn("case", c.isChanged && "modifie")}>
          <input
            type="checkbox"
            id={code}
            name={code}
            checked={c.value === true}
            disabled={c.disabled}
            onChange={(e) => c.onChange(e.target.checked)}
          />
          <span>
            <Code code={code} />
            {children}
          </span>
        </label>
      </WithHelp>
      <Alerte>{c.notice}</Alerte>
      {c.isChanged && <OriginalValue field={c} />}
    </>
  );
}

export function Choices({
  code,
  label,
  options,
  children,
}: {
  code: string;
  label: ReactNode;
  options: [string, string][];
  children?: ReactNode;
}) {
  const c = useField(code);
  return (
    <div className={cn("champ", c.isChanged && "modifie")}>
      <WithHelp code={code}>
        <label htmlFor={code}>{label}</label>
      </WithHelp>
      <select
        id={code}
        name={code}
        value={String(c.value)}
        onChange={(e) => c.onChange(e.target.value)}
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
      {children}
      <OriginalValue field={c} />
    </div>
  );
}

type CellType = "case" | "entier" | "annee";
const COLUMNS = ["", "", "deux", "trois", "quatre", "cinq", "six"];

// Grille : une ligne par libellé, une case par colonne (membre du foyer, année, catégorie…)
export function Grid({
  rows,
  columns,
  headers = true,
}: {
  rows: [string, string[], CellType?][];
  columns: string[];
  headers?: boolean;
}) {
  return (
    <>
      {headers && <ColumnHeaders texts={columns} />}
      {rows.map(([label, codes, type]) => (
        <div className="grille" key={label}>
          <WithHelp code={codes[0]}>
            <span className="label">{label}</span>
          </WithHelp>
          <div className={COLUMNS[columns.length]}>
            {codes.map((code, i) => (
              <Cellule
                key={code}
                code={code}
                name={`${label}, ${columns[i]} (${code})`}
                type={type}
              />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

export function ColumnHeaders({ texts }: { texts: string[] }) {
  return (
    <div className={`${COLUMNS[texts.length]} entetes`} aria-hidden>
      {texts.map((t) => (
        <span key={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</span>
      ))}
    </div>
  );
}

function Cellule({ code, name, type }: { code: string; name: string; type?: CellType }) {
  const c = useField(code);
  const title = c.isChanged ? `Dossier : ${describeValue(c.baseValue)}` : undefined;
  if (type === "case") {
    return (
      <div className={c.isChanged ? "modifie" : undefined} title={title}>
        <label className="case">
          <input
            type="checkbox"
            id={code}
            name={code}
            aria-label={name}
            checked={c.value === true}
            disabled={c.disabled}
            onChange={(e) => c.onChange(e.target.checked)}
          />
          <span className="code">{code}</span>
        </label>
      </div>
    );
  }
  return (
    <div className={c.isChanged ? "modifie" : undefined} title={title}>
      <label htmlFor={code} className="code">
        {code}
      </label>
      {type === "annee" ? (
        <Entree code={code} integer maxLength={4} placeholder="aaaa" label={name} />
      ) : (
        <Entree code={code} integer={type === "entier"} label={name} />
      )}
      <FieldError code={code} field={c} />
    </div>
  );
}

// Ce qui dépend de la saisie ou du millésime, et qu'il faut savoir sans le demander
export const Alerte = ({ children }: { children: ReactNode }) =>
  children ? (
    <p className="aide" role="status">
      {children}
    </p>
  ) : null;

export function Section({
  num,
  title,
  isOpen,
  children,
}: {
  num: number;
  title: string;
  isOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details className="section" open={isOpen}>
      <summary>
        <span className="num">{num}</span>
        {title}
      </summary>
      {children}
    </details>
  );
}

export function SubSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="sous-section">
      <summary>{title}</summary>
      {children}
    </details>
  );
}
