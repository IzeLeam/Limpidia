import type { Metadata } from "next";
import Link from "next/link";

import { seller } from "@/config/seller";
import { siteConfig } from "@/config/site";
import { enabledProviders, turnstileSiteKey } from "@/features/auth/auth";
import { billingEnabled } from "@/features/billing/billing";
import { feedbackEnabled } from "@/features/feedback/emails";
import { LegalPage } from "@/features/legal/components/legal-page";

export const metadata: Metadata = { title: "Confidentialité" };

export default function PrivacyPage() {
  const { contact } = seller;
  const others = [
    "à Backblaze pour la sauvegarde chiffrée",
    billingEnabled && "à Stripe pour un paiement",
    turnstileSiteKey && "à Cloudflare pour le contrôle anti-robot",
    feedbackEnabled &&
      "à Google, qui héberge notre messagerie : elle reçoit vos avis et une copie de vos confirmations d’achat",
  ].filter(Boolean) as string[];
  return (
    <LegalPage title="Confidentialité">
      {seller.legalName && (
        <p>
          Le responsable de vos données est l’éditeur du site, nommé dans les{" "}
          <Link href="/mentions-legales">mentions légales</Link>.
        </p>
      )}
      <h2>Vos données fiscales</h2>
      <p>
        Votre dossier et vos comparaisons sont chiffrés dans votre navigateur avant d’être envoyés.
        Le serveur n’enregistre que la version chiffrée. La clé y est aussi, mais verrouillée par
        votre mot de passe, votre phrase de chiffrement ou votre kit de secours, que nous ne gardons
        pas. Si vous les perdez tous, personne ne peut rouvrir votre dossier.
      </p>
      <p>La démonstration de l’accueil calcule dans votre navigateur et n’envoie rien.</p>

      <h2>Votre compte</h2>
      <p>
        Pour vous reconnaître, nous gardons votre nom, votre adresse e-mail et une empreinte de
        votre mot de passe. Chaque connexion enregistre aussi l’adresse IP et le navigateur
        utilisés. Ces données servent à fournir le service et à le protéger, à rien d’autre : ni
        publicité, ni mesure d’audience, ni revente.
      </p>
      {enabledProviders.includes("google") && (
        <p>
          Si vous vous connectez avec Google, Google nous transmet votre nom, votre adresse e-mail
          et votre photo de profil. Il sait alors que vous utilisez {siteConfig.name}, mais ne voit
          rien de votre dossier.
        </p>
      )}

      {turnstileSiteKey && (
        <p>
          Sur les pages de connexion, d’inscription et de mot de passe oublié, Cloudflare, une
          société américaine, vérifie que vous n’êtes pas un robot. Il reçoit pour cela votre
          adresse IP et les caractéristiques techniques de votre navigateur, et s’en sert aussi pour
          améliorer sa détection. Votre mot de passe et votre dossier ne lui sont pas envoyés.{" "}
          <a href="https://www.cloudflare.com/turnstile-privacy-policy/">
            Sa politique de confidentialité
          </a>{" "}
          le détaille.
        </p>
      )}

      {billingEnabled && (
        <p>
          Si vous passez à Plus, Stripe encaisse le paiement et reçoit votre adresse e-mail et vos
          données bancaires. Nous gardons seulement la saison, la date et la référence du paiement.
          Stripe et nous conservons les pièces comptables le temps exigé par la loi, même après la
          suppression du compte.
        </p>
      )}

      {feedbackEnabled && (
        <p>
          Si vous donnez votre avis, votre message et votre adresse arrivent dans notre messagerie,
          hébergée par Google. Le site n’en garde pas de copie, et nous l’y effaçons au bout d’un
          an.
        </p>
      )}

      <h2>Durée</h2>
      <p>
        Vos données restent tant que votre compte existe. Le supprimer, depuis la page{" "}
        <Link href="/compte">Compte</Link>, efface aussitôt le compte, le dossier et les
        comparaisons. Un compte dont l’adresse n’est jamais confirmée est effacé après sept jours.
        Le journal technique du serveur (adresse IP, page demandée, navigateur) est gardé une
        quinzaine de jours, pour repérer les attaques.
      </p>

      <p>
        Chaque nuit, une copie chiffrée du site est envoyée sur les serveurs européens de Backblaze,
        une société américaine, pour tout rétablir en cas de panne. Backblaze ne peut pas la lire.
        Des données supprimées du site restent dans ces copies six mois au plus.
      </p>

      <h2>Cookies</h2>
      <p>
        Un seul type de cookie, nécessaire à la connexion. Votre navigateur retient aussi le thème
        choisi, votre avancée dans le questionnaire et la clé de votre dossier. Aucun de ces
        éléments ne sert à vous suivre.
      </p>

      <h2>Qui y a accès</h2>
      <p>
        Le site et ses e-mails sont hébergés par OVH SAS, une société française. Vos données ne sont
        transmises à personne d’autre, sauf {new Intl.ListFormat("fr").format(others)}. L’adresse IP
        d’une attaque contre le site peut aussi être signalée à CrowdSec, le service qui protège le
        serveur.
      </p>

      <h2>Vos droits</h2>
      <p>
        Vous pouvez consulter, corriger, récupérer ou effacer vos données, et vous opposer à leur
        usage.{" "}
        {contact ? (
          <>
            Écrivez à <a href={`mailto:${contact}`}>{contact}</a>.
          </>
        ) : (
          "Votre dossier se corrige à tout moment, et supprimer votre compte efface tout."
        )}{" "}
        En cas de désaccord, vous pouvez saisir la{" "}
        <a href="https://www.cnil.fr/fr/plaintes">CNIL</a>.
      </p>
    </LegalPage>
  );
}
