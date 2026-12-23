import Link from "next/link";
import { paiementActif } from "@/lib/paiement";

// Pied de page Encre de l'accueil et des pages légales
export function PiedDePage() {
  return (
    <footer className="pied">
      <div className="cadre">
        <span className="marque" role="img" aria-label="Limpidia" />
        <p>Simulation indicative, sans valeur d’avis d’imposition. Limpidia applique les règles du simulateur officiel ; ce n’est pas l’administration fiscale.</p>
        <nav aria-label="Informations légales">
          {paiementActif && <Link href="/tarifs">Tarifs</Link>}
          <Link href="/mentions-legales">Mentions légales</Link>
          <Link href="/confidentialite">Confidentialité</Link>
          {paiementActif && <Link href="/conditions-de-vente">Conditions de vente</Link>}
        </nav>
      </div>
    </footer>
  );
}
