import { useEffect, type ReactNode } from "react";

import { ButtonLink } from "@/components/ui/button";
import { EXTENSION_STORE_PAGE } from "@/config/extension";
import { simplifiedFormUrl } from "@/config/official-simulator";
import {
  type ExtensionPresence,
  useExtensionPresence,
} from "@/features/autofill/use-extension-presence";
import { AutofillDemo } from "@/features/landing/components/autofill/autofill-demo";
import { MascotStage } from "@/features/landing/components/mascot-stage";
import { completeMission } from "@/features/tour/tour-progress";
import { useVault } from "@/features/vault/vault-context";

import { BrowserLogo } from "./browser-logo";

const NEW_TAB = { target: "_blank", rel: "noreferrer" };

/** The extension, with or without Plus: installed beforehand, it shows on the simulator that the tax file is ready. */
export function AutofillSection({ taxYear }: { taxYear: string }) {
  const presence = useExtensionPresence();
  const { userId } = useVault();
  const nextStep = findNextStep(presence, taxYear);
  useEffect(() => {
    if (presence === "installed") completeMission(userId, "extension");
  }, [presence, userId]);
  return (
    <section aria-labelledby="autofill-title" className="mb-10">
      <div className="mb-5 flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h2 id="autofill-title" className="heading text-2xl">
          Remplissage automatique
        </h2>
        {nextStep && (
          <ButtonLink href={nextStep.href} variant="primary" data-tour="autofill" {...NEW_TAB}>
            {nextStep.label}
          </ButtonLink>
        )}
        {presence === "unsupported" && (
          <p className="text-muted">Sur Chrome et Edge, depuis un ordinateur</p>
        )}
      </div>
      <div className="relative">
        {/* Only the mascot plays with it: a click anywhere leads to the real thing */}
        <div inert>
          <MascotStage>
            <AutofillDemo isCompact />
          </MascotStage>
        </div>
        {nextStep && (
          // The button above already says it to a screen reader and to the keyboard
          <a
            href={nextStep.href}
            className="absolute inset-0 z-10"
            tabIndex={-1}
            aria-hidden
            {...NEW_TAB}
          />
        )}
      </div>
    </section>
  );
}

function findNextStep(
  presence: ExtensionPresence,
  taxYear: string,
): { href: string; label: ReactNode } | null {
  if (presence === "installed")
    return { href: simplifiedFormUrl(taxYear), label: "Ouvrir le simulateur" };
  if (presence !== "missing") return null;
  // Edge also installs from the Chrome Web Store
  const isEdge = navigator.userAgent.includes("Edg/");
  return {
    href: EXTENSION_STORE_PAGE,
    label: (
      <>
        <BrowserLogo browser={isEdge ? "edge" : "chrome"} />
        Ajouter à {isEdge ? "Edge" : "Chrome"}
      </>
    ),
  };
}
