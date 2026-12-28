"use client";
import { Fragment, useState } from "react";

import { Button, buttonClass } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { siteConfig } from "@/config/site";

const kitFile = (kit: string) =>
  `Kit de secours ${siteConfig.name}\n\n${kit}\n\nIl ouvre vos données si vous oubliez votre mot de passe ou votre phrase de chiffrement.\nGardez-le hors de cet ordinateur (gestionnaire de mots de passe, papier). Personne d'autre ne peut le retrouver pour vous.\n`;

/** Shown only once, when the key is created: without it, a forgotten password makes the data unreadable. */
export function RecoveryKit({ kit, onContinue }: { kit: string; onContinue: () => void }) {
  const [storedSafely, setStoredSafely] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyKit = () =>
    navigator.clipboard.writeText(kit).then(
      () => setCopied(true),
      () => undefined,
    );

  return (
    <section className="max-w-xl space-y-4" aria-labelledby="recovery-kit-title">
      <h2 id="recovery-kit-title" className="heading text-2xl">
        Votre kit de secours
      </h2>
      <p className="text-base text-muted">
        Vos données sont chiffrées dans votre navigateur, et nous n&apos;enregistrons que cette
        version illisible. Si vous oubliez votre mot de passe, ce kit est le seul moyen de les
        retrouver. Rangez-le maintenant, il ne sera plus affiché.
      </p>
      <p className="rounded border border-rule px-4 py-3 text-center font-mono text-lg tracking-wider text-balance select-all">
        <KitGroups kit={kit} />
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={copyKit}>
          {copied ? "Copié" : "Copier"}
        </Button>
        <a
          className={buttonClass()}
          href={`data:text/plain;charset=utf-8,${encodeURIComponent(kitFile(kit))}`}
          download={`kit-de-secours-${siteConfig.name.toLowerCase()}.txt`}
        >
          Télécharger
        </a>
      </div>
      <label className="flex items-center gap-2 text-base">
        <Checkbox
          checked={storedSafely}
          onChange={(event) => setStoredSafely(event.target.checked)}
        />
        J&apos;ai rangé mon kit de secours en lieu sûr.
      </label>
      <Button type="button" variant="primary" disabled={!storedSafely} onClick={onContinue}>
        Continuer
      </Button>
    </section>
  );
}

/** A line only breaks between two groups. */
function KitGroups({ kit }: { kit: string }) {
  return kit.split("-").map((group, index) => (
    <Fragment key={index}>
      {index > 0 && (
        <>
          -<wbr />
        </>
      )}
      {group}
    </Fragment>
  ));
}
