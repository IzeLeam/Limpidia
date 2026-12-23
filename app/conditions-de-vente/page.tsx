import type { Metadata } from "next";
import Link from "next/link";
import { PageLegale } from "@/components/page-legale";
import { SAISON } from "@/lib/paiement";
import { siteConfig } from "@/site.config";

export const metadata: Metadata = { title: "Conditions de vente" };

export default function ConditionsDeVente() {
  const { name, editeur, contact, mediateur } = siteConfig;
  const adresse = contact ? <a href={`mailto:${contact}`}>{contact}</a> : null;
  return (
    <PageLegale titre="Conditions de vente">
      <h2>Vendeur</h2>
      <p>{editeur ? <>{name} est vendu par {editeur}.</> : "Aucune vente n’est ouverte pour l’instant."} {adresse && <>Contact : {adresse}</>}</p>

      <h2>Ce que vous achetez</h2>
      <p>La formule Plus : l’accès, pour une saison fiscale, aux comparaisons et à la liste des cases à reporter sur la déclaration en ligne. La saison {SAISON} concerne la déclaration faite en {SAISON}. L’accès dure jusqu’au passage du site à la saison suivante, à la fin de l’année {SAISON}. Les comparaisons déjà créées restent lisibles ensuite.</p>
      <p>Le dossier et son calcul sont gratuits, avec ou sans achat.</p>

      <h2>Prix et paiement</h2>
      <p>Le prix est affiché en euros, toutes taxes comprises, avant le paiement. Il est réglé en une fois. Ce n’est pas un abonnement : rien n’est renouvelé ni prélevé ensuite. Le paiement passe par Stripe ; {name} ne voit ni ne garde votre numéro de carte. L’accès s’ouvre dès que le paiement est confirmé.</p>

      <h2>Rétractation</h2>
      <p>Vous pouvez changer d’avis pendant 14 jours après l’achat, sans donner de raison, même si vous avez utilisé le service. {adresse ? <>Écrivez à {adresse} depuis l’adresse de votre compte.</> : "Écrivez-nous depuis l’adresse de votre compte."} Vous êtes remboursé en totalité, sur le même moyen de paiement, sous 14 jours au plus, et l’accès se referme.</p>

      <h2>Garantie</h2>
      <p>La garantie légale de conformité des services numériques s’applique (articles L224-25-12 et suivants du code de la consommation). Si le service ne fonctionne pas comme prévu, vous pouvez en demander la correction, ou à défaut une réduction du prix ou un remboursement.</p>
      <p>Les montants calculés sont des estimations, décrites dans les <Link href="/mentions-legales">mentions légales</Link>. Vous restez responsable de votre déclaration.</p>

      <h2>Litige</h2>
      <p>Ces conditions suivent le droit français. {adresse && <>Écrivez d’abord à {adresse}. </>}{mediateur && <>Sans solution, vous pouvez saisir gratuitement le médiateur de la consommation : {mediateur}.</>}</p>
    </PageLegale>
  );
}
