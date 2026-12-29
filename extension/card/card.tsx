import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/ui/logo";
import { LIMPIDIA_PAGES } from "@extension/config";
import { type SimulatorPage } from "@extension/simulator/simulator-page";

import { AutofillStep } from "./autofill-step";
import { CloseButton } from "./close-button";
import { openLimpidia, showLimpidia } from "./limpidia-tab";
import { PageWarnings } from "./page-warnings";
import { Step } from "./step";
import { useAccess } from "./use-access";
import { useAutofill } from "./use-autofill";
import { useSmoothHeight } from "./use-smooth-height";

export function Card({ page }: { page: SimulatorPage }) {
  const { card, content } = useSmoothHeight();
  return (
    <main
      ref={card}
      className="overflow-clip rounded-lg border border-field-border bg-background transition-[height] duration-500 ease-out-expo"
    >
      <div ref={content} className="px-5 pt-4 pb-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-label="Ouvrir Limpidia"
            className="inline-flex cursor-pointer rounded transition-opacity hover:opacity-70"
            onClick={openLimpidia}
          >
            <Wordmark className="h-6" />
          </button>
          <CloseButton />
        </div>
        <AccessStep page={page} />
        <PageWarnings page={page} />
      </div>
    </main>
  );
}

function AccessStep({ page }: { page: SimulatorPage }) {
  const { access, refresh } = useAccess();
  const autofill = useAutofill();
  // Under way since the sign-in: the access read on arrival no longer matters
  const isUnderWay = autofill.state.step !== "idle" && access !== "without-plus";
  if (isUnderWay) return <AutofillStep page={page} autofill={autofill} />;

  switch (access) {
    case "checking":
      return <Step title="Recherche de votre dossier…" />;
    case "ready":
      return <AutofillStep page={page} autofill={autofill} />;
    case "without-plus":
      return (
        <Step title="Votre dossier est prêt à reporter.">
          <Button
            variant="primary"
            className="w-full"
            onClick={() => {
              autofill.cancel();
              void showLimpidia(LIMPIDIA_PAGES.plus);
            }}
          >
            Obtenir Plus
          </Button>
        </Step>
      );
    case "signed-out":
      return (
        <Step
          title="Connectez-vous pour retrouver votre dossier."
          detail="La page se remplira ensuite toute seule."
        >
          <Button
            variant="primary"
            className="w-full"
            onClick={() => autofill.start({ isSignedIn: false })}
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
