import type { Metadata } from "next";

import { seller } from "@/config/seller";
import { siteConfig } from "@/config/site";
import { LegalPage } from "@/features/legal/components/legal-page";
import { Heading, Paragraph, ProseLink } from "@/features/legal/components/prose";

export const metadata: Metadata = { title: "Mentions légales" };

export default function LegalNoticePage() {
  const { legalName, contact, address, phone } = seller;
  return (
    <LegalPage title="Mentions légales">
      <Heading>Éditeur</Heading>
      {legalName ? (
        <Paragraph>
          {siteConfig.name} est édité par {legalName}, aussi directeur de la publication.
          {address && <> Adresse : {address}.</>}
        </Paragraph>
      ) : (
        <Paragraph>
          {siteConfig.name} est un site personnel, édité à titre non professionnel. L’éditeur reste
          anonyme et tient ses coordonnées à la disposition de l’hébergeur, comme le permet
          l’article 1-1 de la loi n° 2004-575 du 21 juin 2004.
        </Paragraph>
      )}
      {contact && (
        <Paragraph>
          Contact : <ProseLink href={`mailto:${contact}`}>{contact}</ProseLink>
          {phone && <>, {phone}</>}
        </Paragraph>
      )}

      <Heading>Hébergeur</Heading>
      <Paragraph>
        OVH SAS, 2 rue Kellermann, 59100 Roubaix, France. Téléphone : 1007, ou +33 9 72 10 10 07
        depuis l’étranger. <ProseLink href="https://www.ovhcloud.com/fr/">ovhcloud.com</ProseLink>
      </Paragraph>

      <Heading>Valeur des calculs</Heading>
      <Paragraph>
        Les montants affichés sont des estimations. Ils n’ont pas la valeur d’un avis d’imposition
        et ne remplacent pas votre déclaration. {siteConfig.name} n’est ni l’administration fiscale,
        ni un conseiller fiscal, et n’a aucun lien avec elle.
      </Paragraph>
      <Paragraph>
        Les règles suivies, leurs sources et les cas non couverts sont dans la page{" "}
        <ProseLink href="/comment-on-calcule">Comment on calcule</ProseLink>.
      </Paragraph>

      <Heading>Données personnelles</Heading>
      <Paragraph>
        Ce que le site garde, et pourquoi, est décrit dans la page{" "}
        <ProseLink href="/confidentialite">Confidentialité</ProseLink>.
      </Paragraph>
    </LegalPage>
  );
}
