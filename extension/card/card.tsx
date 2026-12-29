import type { ReactNode } from "react";

import { Button, buttonClass } from "@/components/ui/button";
import { Wordmark } from "@/components/ui/logo";
import { SIGN_IN_URL } from "@extension/config";
import { type SimulatorPage } from "@extension/simulator/simulator-page";

import { CloseButton } from "./close-button";
import { PageWarnings } from "./page-warnings";
import { useFrameHeight } from "./use-frame-height";
import { useSession } from "./use-session";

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
      <SessionStep />
      <PageWarnings page={page} />
      <p className="mt-4 text-center text-sm text-muted">
        Extension indépendante, sans lien avec l’administration.
      </p>
    </main>
  );
}

function SessionStep() {
  const { status, refresh } = useSession();
  switch (status) {
    case "checking":
      return <Step title="Recherche de votre dossier…" />;
    case "signed-in":
      return (
        <Step title="Votre dossier est prêt à reporter.">
          {/* Filling in the page comes with the next step of the extension */}
          <Button variant="primary" className="w-full" disabled>
            Remplir la page
          </Button>
        </Step>
      );
    case "signed-out":
      return (
        <Step
          title="Connectez-vous pour retrouver votre dossier."
          detail="Limpidia s’ouvre dans un nouvel onglet. Revenez ensuite ici."
        >
          <a
            href={SIGN_IN_URL}
            target="_blank"
            rel="noreferrer"
            className={buttonClass({ variant: "primary" }, "w-full")}
          >
            Se connecter
          </a>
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

function Step({
  title,
  detail,
  children,
}: {
  title: string;
  detail?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mt-5 text-center" aria-live="polite">
      <p className="heading text-2xl">{title}</p>
      {detail && <p className="mt-2 text-muted">{detail}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
