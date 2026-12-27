// Haut de chaque page : le titre à gauche, l'état et les actions de cette page à droite.
// Une nouvelle section va dans components/nav-membre.tsx, un réglage dans components/menu-compte.tsx.
export function EntetePage({ titre, texte, children }: { titre: string; texte?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div>
        <h1 className="titre text-[clamp(2.25rem,3.4vw,3rem)]">{titre}</h1>
        {texte && <p className="mt-3 max-w-[72ch] text-[17px] text-pretty text-muted">{texte}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-x-5 gap-y-3">{children}</div>}
    </div>
  );
}
