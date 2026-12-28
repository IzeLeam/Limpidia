import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

export const metadata = { title: "Page introuvable" };

export default function NotFound() {
  return (
    <main className="page-container flex min-h-screen flex-col">
      <div className="flex h-20 items-center">
        <Logo />
      </div>
      <div className="flex max-w-xl flex-1 flex-col items-start justify-center pb-24">
        <p className="heading text-8xl leading-none text-rule italic lg:text-9xl" aria-hidden>
          404
        </p>
        <h1 className="mt-4 heading text-4xl lg:text-5xl">Cette page n’existe pas</h1>
        <p className="mt-3 text-lg text-muted">
          Le lien est peut-être incomplet, ou la page a été supprimée.
        </p>
        <ButtonLink href="/" variant="primary" className="mt-8">
          Retour à l’accueil
        </ButtonLink>
      </div>
    </main>
  );
}
