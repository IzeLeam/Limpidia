// Textes de l'accueil qui montent de derrière un cache (déclenchement : regie.tsx, style : accueil.css)
/** Titre de section : chaque mot monte à son tour, la `suite` en italique */
export function TitreLeve({ id, texte, suite }: { id: string; texte: string; suite: string }) {
  const debut = texte.split(" ");
  const mots = (liste: string[], de: number) => liste.flatMap((m, i) => [
    <span key={i} className="mot" style={{ "--i": de + i } as React.CSSProperties}><span>{m}</span></span>, " ",
  ]);
  return <h2 id={id} className="titre leve-mots leve">{mots(debut, 0)}<em>{mots(suite.split(" "), debut.length)}</em></h2>;
}

/** Tête de section : le titre à gauche, une ou deux phrases à droite */
export function Tete({ id, texte, suite, children }: { id: string; texte: string; suite: string; children: React.ReactNode }) {
  return (
    <div className="tete">
      <TitreLeve id={id} texte={texte} suite={suite} />
      <div className="leve tete-ligne"><p>{children}</p></div>
    </div>
  );
}
