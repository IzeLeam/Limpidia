// Textes de l'accueil qui montent de derrière un cache (déclenchement : regie.tsx, style : accueil.css)
/** Titre de section : chaque mot monte à son tour, la `suite` en italique */
export function RevealHeading({
  id,
  text,
  emphasis,
}: {
  id: string;
  text: string;
  emphasis: string;
}) {
  const start = text.split(" ");
  const words = (list: string[], de: number) =>
    list.flatMap((m, i) => [
      <span key={i} className="mot" style={{ "--i": de + i } as React.CSSProperties}>
        <span>{m}</span>
      </span>,
      " ",
    ]);
  return (
    <h2 id={id} className="leve-mots leve heading">
      {words(start, 0)}
      <em>{words(emphasis.split(" "), start.length)}</em>
    </h2>
  );
}

/** Tête de section : le titre à gauche, une ou deux phrases à droite */
export function SectionHeader({
  id,
  text,
  emphasis,
  children,
}: {
  id: string;
  text: string;
  emphasis: string;
  children: React.ReactNode;
}) {
  return (
    <div className="tete">
      <RevealHeading id={id} text={text} emphasis={emphasis} />
      <div className="leve tete-ligne">
        <p>{children}</p>
      </div>
    </div>
  );
}
