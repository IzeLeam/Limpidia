import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/ui/logo";
import { LIMPIDIA_PAGES } from "@extension/config";
import { type SimulatorPage } from "@extension/simulator/simulator-page";

import { AutofillStep } from "./autofill-step";
import { CloseButton } from "./close-button";
import { showLimpidia } from "./limpidia-tab";
import { PageWarnings } from "./page-warnings";
import { Step } from "./step";
import { useAccess } from "./use-access";
import { useFrameHeight } from "./use-frame-height";

export function Card({ page }: { page: SimulatorPage }) {
  const content = useFrameHeight();
  return (
    <main
      ref={content}
      className="rounded-lg border border-field-border bg-background px-5 pt-4 pb-5"
    >
      <div className="flex items-center justify-between">
        <Wordmark label="Limpidia" className="h-6" />
        <CloseButton />
      </div>
      <AccessStep page={page} />
      <PageWarnings page={page} />
      <p className="mt-4 text-center text-sm text-muted">
        Extension indépendante, sans lien avec l’administration.
      </p>
    </main>
  );
}

function AccessStep({ page }: { page: SimulatorPage }) {
  const { access, refresh } = useAccess();
  switch (access) {
    case "checking":
      return <Step title="Recherche de votre dossier…" />;
    case "ready":
      return <AutofillStep page={page} />;
    case "without-plus":
      return (
        <Step title="Votre dossier est prêt à reporter.">
          <Button
            variant="primary"
            className="w-full"
            onClick={() => showLimpidia(LIMPIDIA_PAGES.plus)}
          >
            Obtenir Plus
          </Button>
        </Step>
      );
    case "signed-out":
      return (
        <Step
          title="Connectez-vous pour retrouver votre dossier."
          detail="Limpidia s’ouvre dans un autre onglet. Revenez ensuite ici."
        >
          <Button
            variant="primary"
            className="w-full"
            onClick={() => showLimpidia(LIMPIDIA_PAGES.signIn)}
          >
            Se connecter
          </Button>
        </Step>
      );
    case "unreachable":
      return (
        <Step title="Limpidia ne répond pas.">
          <Button className="w-full" onClick={refresh}>
            Réessayer
          </Button>
        </Step>
      );
  }
}
