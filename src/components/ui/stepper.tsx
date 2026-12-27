"use client";

// Un nombre entre deux boutons − et + ; aux bornes, le bouton s'efface mais garde le focus clavier.
export function Stepper({ value, onChange, max, name, decrementLabel, incrementLabel }: {
  value: number; onChange: (n: number) => void; max: number; name: string; decrementLabel: string; incrementLabel: string;
}) {
  return (
    <span className="compteur" role="group" aria-label={name}>
      <button type="button" aria-label={decrementLabel} aria-disabled={value === 0} onClick={() => onChange(Math.max(0, value - 1))}>
        <svg viewBox="0 0 12 12" aria-hidden><path d="M3 6h6" /></svg>
      </button>
      <output>{value}</output>
      <button type="button" aria-label={incrementLabel} aria-disabled={value === max} onClick={() => onChange(Math.min(max, value + 1))}>
        <svg viewBox="0 0 12 12" aria-hidden><path d="M3 6h6M6 3v6" /></svg>
      </button>
    </span>
  );
}
