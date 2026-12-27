// Pictogrammes de la charte : Dossier, Calcul, Variantes, Sécurité. Trait unique, dans la couleur du texte.
const traces = {
  taxFile: (
    <>
      <path d="M4 9.5c0-1.1.9-2 2-2h6.2c.6 0 1.1.3 1.5.8l1.6 2.2H26c1.1 0 2 .9 2 2v11c0 1.1-.9 2-2 2H6c-1.1 0-2-.9-2-2z" />
      <path d="M4 12.5h10.4" />
    </>
  ),
  calculation: (
    <>
      <rect x="8" y="4" width="16" height="24" rx="2.5" />
      <rect x="11" y="7" width="10" height="4" rx="1" />
      {[15, 19, 23].flatMap((y) =>
        [11.8, 16, 20.2].map((x) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.05" fill="currentColor" stroke="none" />
        )),
      )}
    </>
  ),
  variants: (
    <>
      <path d="M11 5v21M6.5 21.5 11 26l4.5-4.5" />
      <path d="M21 27V6M16.5 10.5 21 6l4.5 4.5" />
    </>
  ),
  security: (
    <>
      <rect x="6.5" y="14" width="19" height="14" rx="2.5" />
      <path d="M10.5 14v-3.5a5.5 5.5 0 0 1 11 0V14" />
      <circle cx="16" cy="19.6" r="1.8" />
      <path d="M16 21.4V24" />
    </>
  ),
};

export type Icon = keyof typeof traces;

export function Icon({ name, className = "size-8" }: { name: Icon; className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {traces[name]}
    </svg>
  );
}
