import { ButtonLink } from "@/components/ui/button";
import { ExternalLink, TextLink } from "@/components/ui/text-link";
import { EXTENSION_STORE_PAGE } from "@/config/extension";
import { simplifiedFormUrl } from "@/config/official-simulator";
import { useExtensionPresence } from "@/features/autofill/use-extension-presence";
import { prefersReducedMotion } from "@/lib/prefers-reduced-motion";

/** The extension, with or without Plus: installed beforehand, it shows on the simulator that the tax file is ready. */
export function ExtensionOffer({
  boxCount,
  taxYear,
  hasPlus,
}: {
  boxCount: number;
  taxYear: string;
  hasPlus: boolean;
}) {
  const presence = useExtensionPresence();
  if (presence === "checking") return null;
  if (presence === "installed") return <InstalledExtension taxYear={taxYear} hasPlus={hasPlus} />;
  return (
    <section
      aria-labelledby="extension-title"
      className="mb-12 grid items-center gap-x-10 gap-y-6 border-y border-line py-8 lg:grid-cols-[minmax(0,1fr)_28rem]"
    >
      <div>
        <h2 id="extension-title" className="heading text-3xl text-balance">
          {boxCount > 1 ? `Vos ${boxCount} cases` : "Vos cases"}, remplies toutes seules.
        </h2>
        <p className="mt-3 max-w-prose text-lg text-pretty text-muted">
          L’extension Limpidia reporte votre dossier sur le simulateur officiel. Vous relisez, vous
          validez.
        </p>
        {presence === "missing" ? (
          <ButtonLink
            href={EXTENSION_STORE_PAGE}
            target="_blank"
            rel="noreferrer"
            variant="primary"
            className="mt-6"
          >
            Ajouter à Chrome
          </ButtonLink>
        ) : (
          <p className="mt-6 font-semibold">À installer depuis Chrome, sur un ordinateur.</p>
        )}
        <p className="mt-3 text-sm text-muted">
          Installation gratuite. Le remplissage est compris dans{" "}
          {hasPlus ? "votre formule Plus" : "la formule Plus"}.
        </p>
      </div>
      <video
        src="/extension/autofill.mp4"
        poster="/extension/autofill.jpg"
        width={960}
        height={600}
        autoPlay={!prefersReducedMotion()}
        muted
        loop
        playsInline
        controls
        aria-label="L’extension remplit les cases du simulateur officiel, sans le son"
        className="h-auto w-full rounded-lg border border-field-border"
      />
    </section>
  );
}

function InstalledExtension({ taxYear, hasPlus }: { taxYear: string; hasPlus: boolean }) {
  return (
    <p className="mb-8 border-y border-line py-4">
      <strong>Extension installée.</strong>{" "}
      {hasPlus ? (
        <>
          <ExternalLink href={simplifiedFormUrl(taxYear)}>Ouvrir le simulateur</ExternalLink> pour
          qu’elle remplisse la page.
        </>
      ) : (
        <>
          Le remplissage s’ouvre avec <TextLink href="/tarifs">la formule Plus</TextLink>.
        </>
      )}
    </p>
  );
}
