import Link from "next/link";

import { billingEnabled } from "@/features/billing/billing";

// Pied de page Encre de l'accueil et des pages légales
export function SiteFooter() {
  return (
    <footer className="pied">
      <div className="page-container">
        <span className="wordmark" role="img" aria-label="Limpidia" />
        <p>
          Simulation indicative, sans valeur d’avis d’imposition. Limpidia n’est pas
          l’administration fiscale, et ses résultats peuvent différer du simulateur officiel.
        </p>
        <nav aria-label="Informations légales">
          {billingEnabled && <Link href="/tarifs">Tarifs</Link>}
          <Link href="/comment-on-calcule">Comment on calcule</Link>
          <Link href="/mentions-legales">Mentions légales</Link>
          <Link href="/confidentialite">Confidentialité</Link>
          {billingEnabled && <Link href="/conditions-de-vente">Conditions de vente</Link>}
          {billingEnabled && <Link href="/retractation">Renoncer à un achat</Link>}
        </nav>
      </div>
    </footer>
  );
}
