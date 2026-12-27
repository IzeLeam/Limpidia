import type { Metadata } from "next";
import Link from "next/link";

import { seller } from "@/config/seller";
import { siteConfig } from "@/config/site";
import { LegalPage } from "@/features/legal/components/legal-page";

export const metadata: Metadata = { title: "Mentions légales" };

export default function LegalNoticePage() {
  const { legalName, contact, address, phone } = seller;
  return (
    <LegalPage title="Mentions légales">
      <h2>Éditeur</h2>
      {legalName ? (
        <p>
          {siteConfig.name} est édité par {legalName}, aussi directeur de la publication.
          {address && <> Adresse : {address}.</>}
        </p>
      ) : (
        <p>
          {siteConfig.name} est un site personnel, édité à titre non professionnel. L’éditeur reste
          anonyme et tient ses coordonnées à la disposition de l’hébergeur, comme le permet
          l’article 1-1 de la loi n° 2004-575 du 21 juin 2004.
        </p>
      )}
      {contact && (
        <p>
          Contact : <a href={`mailto:${contact}`}>{contact}</a>
          {phone && <>, {phone}</>}
        </p>
      )}

      <h2>Hébergeur</h2>
      <p>
        OVH SAS, 2 rue Kellermann, 59100 Roubaix, France. Téléphone : 1007, ou +33 9 72 10 10 07
        depuis l’étranger. <a href="https://www.ovhcloud.com/fr/">ovhcloud.com</a>
      </p>

      <h2>Valeur des calculs</h2>
      <p>
        Les montants affichés sont des estimations. Ils n’ont pas la valeur d’un avis d’imposition
        et ne remplacent pas votre déclaration. {siteConfig.name} n’est ni l’administration fiscale,
        ni un conseiller fiscal, et n’a aucun lien avec elle.
      </p>
      <p>
        Les règles suivies, leurs sources et les cas non couverts sont dans la page{" "}
        <Link href="/comment-on-calcule">Comment on calcule</Link>.
      </p>

      <h2>Données personnelles</h2>
      <p>
        Ce que le site garde, et pourquoi, est décrit dans la page{" "}
        <Link href="/confidentialite">Confidentialité</Link>.
      </p>
    </LegalPage>
  );
}
