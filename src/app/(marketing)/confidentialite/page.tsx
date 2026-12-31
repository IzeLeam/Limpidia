import type { Metadata } from "next";

import { Heading, Paragraph } from "@/components/ui/prose";
import { TextLink } from "@/components/ui/text-link";
import { seller } from "@/config/seller";
import { siteConfig } from "@/config/site";
import { turnstileSiteKey } from "@/features/auth/auth";
import { enabledProviders } from "@/features/auth/social-providers";
import { billingEnabled } from "@/features/billing/config";
import { feedbackEnabled } from "@/features/feedback/emails";
import { LegalPage } from "@/features/legal/components/legal-page";

export const metadata: Metadata = {
  title: "Confidentialité",
  description:
    "Votre dossier d’impôt est chiffré dans votre navigateur. Ce que Limpidia garde, pourquoi, combien de temps, et vos droits.",
};

const RECIPIENTS = [
  { text: "à Backblaze pour la sauvegarde chiffrée", isUsed: true },
  { text: "à Stripe pour un paiement", isUsed: billingEnabled },
  { text: "à Cloudflare pour le contrôle anti-robot", isUsed: !!turnstileSiteKey },
];

/** The services that receive data in this configuration, as one sentence. */
const listRecipients = () =>
  new Intl.ListFormat("fr").format(
    RECIPIENTS.filter(({ isUsed }) => isUsed).map(({ text }) => text),
  );

export default function PrivacyPage() {
  const { contact } = seller;
  return (
    <LegalPage title="Confidentialité">
      {seller.legalName && (
        <Paragraph>
          Le responsable de vos données est l’éditeur du site, nommé dans les{" "}
          <TextLink href="/mentions-legales">mentions légales</TextLink>.
        </Paragraph>
      )}
      <Heading>Vos données fiscales</Heading>
      <Paragraph>
        Votre dossier et vos comparaisons sont chiffrés dans votre navigateur avant d’être envoyés.
        Le serveur n’enregistre que la version chiffrée. La clé y est aussi, mais verrouillée par
        votre mot de passe, votre phrase de chiffrement ou votre kit de secours, que nous ne gardons
        pas. Si vous les perdez tous, personne ne peut rouvrir votre dossier.
      </Paragraph>
      <Paragraph>
        La démonstration de l’accueil calcule dans votre navigateur et n’envoie rien.
      </Paragraph>

      <Heading>L’extension Chrome</Heading>
      <Paragraph>
        L’extension n’agit que sur {siteConfig.name} et sur le simulateur officiel. Quand vous
        ouvrez le simulateur, elle demande à {siteConfig.name} si vous êtes connecté et si vous avez
        la formule Plus. Quand vous lancez le remplissage, votre dossier est déchiffré dans votre
        navigateur et l’extension reçoit les cases à remplir, jamais votre mot de passe ni votre
        clé. Elle ne les enregistre pas et ne nous envoie aucun montant.
      </Paragraph>
      <Paragraph>
        Les cases remplies arrivent sur le site de l’administration, comme si vous les aviez tapées
        vous-même. L’extension ne valide aucune page à votre place, et ne sert ni à la publicité, ni
        à la mesure d’audience, ni à la revente de données.
      </Paragraph>

      <Paragraph>
        L’usage des données reçues par l’extension respecte les{" "}
        <TextLink href="https://developer.chrome.com/docs/webstore/program-policies/limited-use">
          règles du Chrome Web Store sur les données des utilisateurs
        </TextLink>
        , y compris les exigences d’usage limité (« Limited Use »).
      </Paragraph>

      <Heading>Votre compte</Heading>
      <Paragraph>
        Pour vous reconnaître, nous gardons votre nom, votre adresse e-mail et une empreinte de
        votre mot de passe. Chaque connexion enregistre aussi l’adresse IP et le navigateur
        utilisés. Ces données servent à fournir le service et à le protéger, à rien d’autre : ni
        publicité, ni mesure d’audience, ni revente.
      </Paragraph>
      {enabledProviders.includes("google") && (
        <Paragraph>
          Si vous vous connectez avec Google, Google nous transmet votre nom, votre adresse e-mail
          et votre photo de profil. Il sait alors que vous utilisez {siteConfig.name}, mais ne voit
          rien de votre dossier.
        </Paragraph>
      )}

      {turnstileSiteKey && (
        <Paragraph>
          Sur les pages de connexion, d’inscription et de mot de passe oublié, Cloudflare, une
          société américaine, vérifie que vous n’êtes pas un robot. Il reçoit pour cela votre
          adresse IP et les caractéristiques techniques de votre navigateur, et s’en sert aussi pour
          améliorer sa détection. Votre mot de passe et votre dossier ne lui sont pas envoyés.{" "}
          <TextLink href="https://www.cloudflare.com/turnstile-privacy-policy/">
            Sa politique de confidentialité
          </TextLink>{" "}
          le détaille.
        </Paragraph>
      )}

      {billingEnabled && (
        <Paragraph>
          Si vous passez à Plus, Stripe encaisse le paiement et reçoit votre adresse e-mail et vos
          données bancaires. Nous gardons seulement la saison, la date et la référence du paiement,
          et une copie de votre confirmation d’achat dans notre messagerie, hébergée par OVH. Stripe
          et nous conservons les pièces comptables le temps exigé par la loi, même après la
          suppression du compte.
        </Paragraph>
      )}

      {feedbackEnabled && (
        <Paragraph>
          Si vous donnez votre avis, votre message et votre adresse arrivent dans notre messagerie,
          hébergée par OVH. Le site n’en garde pas de copie, et nous l’y effaçons au bout d’un an.
        </Paragraph>
      )}

      <Heading>Durée</Heading>
      <Paragraph>
        Vos données restent tant que votre compte existe. Le supprimer, depuis la page{" "}
        <TextLink href="/compte">Compte</TextLink>, efface aussitôt le compte, le dossier et les
        comparaisons. Un compte dont l’adresse n’est jamais confirmée est effacé après sept jours.
        Le journal technique du serveur (adresse IP, page demandée, navigateur) est gardé une
        quinzaine de jours, pour repérer les attaques.
      </Paragraph>

      <Paragraph>
        Chaque nuit, une copie chiffrée du site est envoyée sur les serveurs européens de Backblaze,
        une société américaine, pour tout rétablir en cas de panne. Backblaze ne peut pas la lire.
        Des données supprimées du site restent dans ces copies six mois au plus.
      </Paragraph>

      <Heading>Cookies</Heading>
      <Paragraph>
        Un seul type de cookie, nécessaire à la connexion. Votre navigateur retient aussi le thème
        choisi, votre avancée dans le questionnaire et la clé de votre dossier. Aucun de ces
        éléments ne sert à vous suivre.
      </Paragraph>

      <Heading>Qui y a accès</Heading>
      <Paragraph>
        Le site et ses e-mails sont hébergés par OVH SAS, une société française. Vos données ne sont
        transmises à personne d’autre, sauf {listRecipients()}. L’adresse IP d’une attaque contre le
        site peut aussi être signalée à CrowdSec, le service qui protège le serveur.
      </Paragraph>

      <Heading>Vos droits</Heading>
      <Paragraph>
        Vous pouvez consulter, corriger, récupérer ou effacer vos données, et vous opposer à leur
        usage.{" "}
        {contact ? (
          <>
            Écrivez à <TextLink href={`mailto:${contact}`}>{contact}</TextLink>.
          </>
        ) : (
          "Votre dossier se corrige à tout moment, et supprimer votre compte efface tout."
        )}{" "}
        En cas de désaccord, vous pouvez saisir la{" "}
        <TextLink href="https://www.cnil.fr/fr/plaintes">CNIL</TextLink>.
      </Paragraph>
    </LegalPage>
  );
}
