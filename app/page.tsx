import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { achat } from "@/db/app-schema";
import { user } from "@/db/schema";
import { inscriptionsOuvertes } from "@/lib/inscriptions";
import { SAISON, lireOffre, paiementActif } from "@/lib/paiement";
import { palier } from "@/lib/palier";
import { SiteHeader } from "@/components/site-header";
import { Formules } from "@/components/formules";
import { PiedDePage } from "@/components/pied-de-page";
import { AppelFinal } from "@/components/accueil/appel-final";
import { CalculDirect } from "@/components/accueil/calcul-direct";
import { Comparaison } from "@/components/accueil/comparaison";
import { Compte } from "@/components/accueil/compte";
import { DossierSousCle } from "@/components/accueil/dossier-sous-cle";
import { Tete, TitreLeve } from "@/components/accueil/leve";
import { Regie } from "@/components/accueil/regie";
import { Remplissage } from "@/components/accueil/remplissage";
import "./accueil.css";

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
  const [comptes, { prix }] = await Promise.all([effectifs(), lireOffre()]);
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
                Limpidia calcule votre impôt sur le revenu avec les règles du simulateur officiel, et vous montre d’où vient chaque euro.
              </p>
            </div>
            <CalculDirect />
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
            <Formules prix={prix} membre={null} niveau="h3" />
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
