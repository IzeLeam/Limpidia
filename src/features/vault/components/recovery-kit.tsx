"use client";
import { Fragment, useState } from "react";

import { siteConfig } from "@/config/site";

// Montré une seule fois, à la création de la clé : sans lui, un mot de passe oublié rend les données illisibles.
export function RecoveryKit({ kit, onContinue }: { kit: string; onContinue: () => void }) {
  const [range, setRange] = useState(false);
  const [copied, setCopie] = useState(false);
  const fichier = `data:text/plain;charset=utf-8,${encodeURIComponent(
    `Kit de secours ${siteConfig.name}\n\n${kit}\n\nIl ouvre vos données si vous oubliez votre mot de passe ou votre phrase de chiffrement.\nGardez-le hors de cet ordinateur (gestionnaire de mots de passe, papier). Personne d'autre ne peut le retrouver pour vous.\n`,
  )}`;

  return (
    <section className="max-w-xl space-y-4" aria-labelledby="kit-titre">
      <h2 id="kit-titre" className="heading text-[22px]">
        Votre kit de secours
      </h2>
      <p className="text-[15px] text-muted">
        Vos données sont chiffrées dans votre navigateur : personne ne peut les lire sans votre mot
        de passe, pas même nous. Si vous l&apos;oubliez, ce kit est le seul moyen de les retrouver.
        Rangez-le maintenant, il ne sera plus affiché.
      </p>
      <p className="rounded-[3px] border border-rule px-4 py-3 text-center font-mono text-lg tracking-wider text-balance select-all">
        {/* A line only breaks between two groups */}
        {kit.split("-").map((g, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <>
                -<wbr />
              </>
            )}
            {g}
          </Fragment>
        ))}
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn"
          onClick={() =>
            navigator.clipboard.writeText(kit).then(
              () => setCopie(true),
              () => undefined,
            )
          }
        >
          {copied ? "Copié" : "Copier"}
        </button>
        <a
          className="btn"
          href={fichier}
          download={`kit-de-secours-${siteConfig.name.toLowerCase()}.txt`}
        >
          Télécharger
        </a>
      </div>
      <label className="flex items-center gap-2 text-[15px]">
        <input type="checkbox" checked={range} onChange={(e) => setRange(e.target.checked)} />
        J&apos;ai rangé mon kit de secours en lieu sûr.
      </label>
      <button type="button" className="btn btn-primary" disabled={!range} onClick={onContinue}>
        Continuer
      </button>
    </section>
  );
}
