import { redirect } from "next/navigation";
import { getSession } from "@/features/auth/session";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { achat } from "@/db/app-schema";
import { user } from "@/db/auth-schema";
import { inscriptionsOuvertes } from "@/features/auth/sign-up-access";
import { SAISON, lireOffre, paiementActif } from "@/features/billing/billing";
import { palier } from "@/features/landing/round-down";
import { SiteHeader } from "@/features/navigation/components/site-header";
import { Formules } from "@/features/billing/components/plans";
import { PiedDePage } from "@/components/layout/site-footer";
import { AppelFinal } from "@/features/landing/components/final-call";
import { CalculDirect } from "@/features/landing/components/live-calculation";
import { Comparaison } from "@/features/landing/components/scenario-demo";
import { Compte } from "@/features/landing/components/count-up";
import { DossierSousCle } from "@/features/landing/components/encryption-demo";
import { Tete, TitreLeve } from "@/features/landing/components/reveal-heading";
import { Regie } from "@/features/landing/components/mascot-director";
import { Remplissage } from "@/features/landing/components/autofill-demo";
import "@/features/landing/landing.css";

// Vrais effectifs, arrondis vers le bas, chacun masqué tant qu'il est sous 10. Base injoignable : l'accueil s'affiche sans eux.
async function effectifs() {
  try {
    const [inscrits, clients] = await Promise.all([db.$count(user), db.$count(achat, eq(achat.saison, SAISON))]);
    return [
      { nombre: palier(inscrits), libelle: "inscrits" },
      { nombre: palier(clients), libelle: "clients cette saison" },
    ].filter((c) => c.nombre > 0);
  } catch {
    return [];
  }
}

export default async function Accueil() {
  if (await getSession()) redirect("/dossier");
  const [comptes, offre] = await Promise.all([effectifs(), lireOffre(undefined)]);
  return (
    <>
      <SiteHeader />
      <main className="accueil flex-1 overflow-x-clip">
        <Regie />
        <section className="cadre accueil-hero" aria-labelledby="accroche">
          <div className="premier-ecran">
            <div className="ouverture">
              <h1 id="accroche" className="titre">Chaque euro s’explique.</h1>
              <p className="lede">
                Limpidia estime votre impôt sur le revenu et vous montre d’où vient chaque euro.
              </p>
            </div>
            <CalculDirect ouvert={inscriptionsOuvertes()} />
          </div>
          <ul className="preuves">
            {comptes.map((c, i) => (
              <li key={c.libelle} className="entre" style={{ "--i": i } as React.CSSProperties}>
                <span className="chiffre"><Compte valeur={c.nombre} />+</span>
                {c.libelle}
              </li>
            ))}
            <li className="entre" style={{ "--i": comptes.length } as React.CSSProperties}><span className="chiffre">0 €</span>pour calculer votre impôt</li>
          </ul>
        </section>

        <section className="bande" aria-labelledby="garde">
          <div className="cadre">
            <Tete id="garde" texte="Votre dossier," suite="gardé sous clé.">Chaque valeur s’enregistre aussitôt, chiffrée dans votre navigateur. Faites glisser le cadenas.</Tete>
            <DossierSousCle />
          </div>
        </section>

        <section className="cadre volee" aria-labelledby="comparer">
          <Tete id="comparer" texte="Comparez avant" suite="de décider.">Cochez une idée et voyez ce qu’elle change sur votre impôt. Votre dossier, lui, ne bouge pas.</Tete>
          <Comparaison />
        </section>

        <div className="ruban">
          {/* eslint-disable-next-line @next/next/no-img-element -- décor vectoriel */}
          <img src="/filigrane.svg" alt="" className="filigrane" />
        </div>

        <section className="cadre volee" aria-labelledby="remplir">
          <Tete id="remplir" texte="Le site des impôts," suite="rempli pour vous.">Un clic sur l’extension, et votre dossier se reporte tout seul. Bientôt disponible.</Tete>
          <Remplissage />
        </section>

        {paiementActif && (
          <section className="cadre volee" aria-labelledby="tarifs">
            <Tete id="tarifs" texte="Gratuit pour calculer," suite="Plus pour décider.">Un seul paiement par saison. Aucun abonnement.</Tete>
            <Formules offre={offre} membre={null} niveau="h3" />
          </section>
        )}

        <section className="bande cloture" aria-labelledby="commencer">
          {/* eslint-disable-next-line @next/next/no-img-element -- décor vectoriel */}
          <img src="/filigrane.svg" alt="" className="filigrane" />
          <div className="cadre">
            <TitreLeve id="commencer" texte="Votre impôt," suite="enfin limpide." />
            <AppelFinal ouvert={inscriptionsOuvertes()} />
          </div>
        </section>
      </main>
      <PiedDePage />
    </>
  );
}
