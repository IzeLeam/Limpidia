import { ButtonLink } from "@/components/ui/button";
import { InkCard } from "@/components/ui/ink-card";
import { EXTENSION_STORE_PAGE } from "@/config/extension";
import { simplifiedFormUrl } from "@/config/official-simulator";
import { useExtensionPresence } from "@/features/autofill/use-extension-presence";
import { AutofillDemo } from "@/features/landing/components/autofill/autofill-demo";
import { MascotStage } from "@/features/landing/components/mascot-stage";

import { BrowserLogo } from "./browser-logo";

const TITLE = "Remplissage automatique";

/** The extension, with or without Plus: installed beforehand, it shows on the simulator that the tax file is ready. */
export function AutofillCard({ taxYear, hasPlus }: { taxYear: string; hasPlus: boolean }) {
  return (
    <InkCard label={TITLE}>
      <h2 className="mb-5 heading text-3xl">{TITLE}</h2>
      <MascotStage>
        <AutofillDemo isCompact />
      </MascotStage>
      <div className="mt-5 grid gap-3">
        <NextStep taxYear={taxYear} hasPlus={hasPlus} />
      </div>
    </InkCard>
  );
}

function NextStep({ taxYear, hasPlus }: { taxYear: string; hasPlus: boolean }) {
  const presence = useExtensionPresence();
  switch (presence) {
    case "checking":
      return <div className="h-12" />;
    case "unsupported":
      return <p>Sur Chrome et Edge, depuis un ordinateur.</p>;
    case "missing":
      return (
        <>
          <InstallButton />
          {!hasPlus && <p className="text-center text-sm text-muted">Compris dans Plus</p>}
        </>
      );
    case "installed":
      return hasPlus ? (
        <ButtonLink
          href={simplifiedFormUrl(taxYear)}
          target="_blank"
          rel="noreferrer"
          variant="primary"
          size="lg"
        >
          Ouvrir le simulateur
        </ButtonLink>
      ) : (
        <ButtonLink href="/tarifs" variant="primary" size="lg">
          Débloquer avec Plus
        </ButtonLink>
      );
  }
}

/** Edge also installs from the Chrome Web Store. */
function InstallButton() {
  const isEdge = navigator.userAgent.includes("Edg/");
  return (
    <ButtonLink
      href={EXTENSION_STORE_PAGE}
      target="_blank"
      rel="noreferrer"
      variant="primary"
      size="lg"
    >
      <BrowserLogo browser={isEdge ? "edge" : "chrome"} />
      Ajouter à {isEdge ? "Edge" : "Chrome"}
    </ButtonLink>
  );
}
