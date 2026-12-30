import { ButtonLink } from "@/components/ui/button";
import { EXTENSION_STORE_PAGE } from "@/config/extension";
import { simplifiedFormUrl } from "@/config/official-simulator";
import { useExtensionPresence } from "@/features/autofill/use-extension-presence";
import { AutofillDemo } from "@/features/landing/components/autofill/autofill-demo";
import { MascotStage } from "@/features/landing/components/mascot-stage";

import { BrowserLogo } from "./browser-logo";

/** The extension, with or without Plus: installed beforehand, it shows on the simulator that the tax file is ready. */
export function AutofillSection({ taxYear }: { taxYear: string }) {
  return (
    <section aria-labelledby="autofill-title" className="mb-10">
      <div className="mb-5 flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h2 id="autofill-title" className="heading text-2xl">
          Remplissage automatique
        </h2>
        <NextStep taxYear={taxYear} />
      </div>
      <MascotStage>
        <AutofillDemo isCompact />
      </MascotStage>
    </section>
  );
}

function NextStep({ taxYear }: { taxYear: string }) {
  const presence = useExtensionPresence();
  switch (presence) {
    case "checking":
      return null;
    case "unsupported":
      return <p className="text-muted">Sur Chrome et Edge, depuis un ordinateur</p>;
    case "missing":
      return <InstallButton />;
    case "installed":
      return (
        <ButtonLink
          href={simplifiedFormUrl(taxYear)}
          target="_blank"
          rel="noreferrer"
          variant="primary"
        >
          Ouvrir le simulateur
        </ButtonLink>
      );
  }
}

/** Edge also installs from the Chrome Web Store. */
function InstallButton() {
  const isEdge = navigator.userAgent.includes("Edg/");
  return (
    <ButtonLink href={EXTENSION_STORE_PAGE} target="_blank" rel="noreferrer" variant="primary">
      <BrowserLogo browser={isEdge ? "edge" : "chrome"} />
      Ajouter à {isEdge ? "Edge" : "Chrome"}
    </ButtonLink>
  );
}
