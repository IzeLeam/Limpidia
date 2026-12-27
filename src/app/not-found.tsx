import Link from "next/link";

import { Logo } from "@/components/ui/logo";

export const metadata = { title: "Page introuvable" };

export default function NotFound() {
  return (
    <main className="page-container flex min-h-screen flex-col">
      <div className="flex h-20 items-center">
        <Logo />
      </div>
      <div className="flex max-w-xl flex-1 flex-col items-start justify-center pb-24">
        <p
          className="heading text-[clamp(5rem,12vw,9rem)] leading-none text-rule italic"
          aria-hidden
        >
          404
        </p>
        <h1 className="mt-4 heading text-[clamp(2rem,3.4vw,3rem)]">Cette page n’existe pas</h1>
        <p className="mt-3 text-[17px] text-muted">
          Le lien est peut-être incomplet, ou la page a été supprimée.
        </p>
        <Link href="/" className="btn btn-primary mt-8">
          Retour à l’accueil
        </Link>
      </div>
    </main>
  );
}
