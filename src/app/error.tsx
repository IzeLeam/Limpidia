"use client";
import { Button, ButtonLink } from "@/components/ui/button";

/** Shown when a page throws at runtime; the error itself is logged by Next.js on the server. */
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="page-container flex flex-1 flex-col items-start justify-center py-24">
      <h1 className="heading text-[clamp(2rem,3.4vw,3rem)]">Une erreur est survenue</h1>
      <p className="mt-3 max-w-[52ch] text-[17px] text-muted">
        Cette page n’a pas pu s’afficher. Vos données enregistrées ne sont pas touchées.
      </p>
      <div className="mt-8 flex gap-2">
        <Button type="button" variant="primary" onClick={() => retry()}>
          Réessayer
        </Button>
        <ButtonLink href="/">Accueil</ButtonLink>
      </div>
    </main>
  );
}
