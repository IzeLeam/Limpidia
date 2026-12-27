import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { db } from "@/db";
import { purchase } from "@/db/app-schema";
import { user } from "@/db/auth-schema";
import { getSession } from "@/features/auth/session";
import { isSignUpOpen } from "@/features/auth/sign-up-access";
import { CURRENT_SEASON, getOffer, billingEnabled } from "@/features/billing/billing";
import { Plans } from "@/features/billing/components/plans";
import { AutofillDemo } from "@/features/landing/components/autofill-demo";
import { AccountPage } from "@/features/landing/components/count-up";
import { EncryptionDemo } from "@/features/landing/components/encryption-demo";
import { FinalCall } from "@/features/landing/components/final-call";
import { CalculDirect } from "@/features/landing/components/live-calculation";
import { MascotDirector } from "@/features/landing/components/mascot-director";
import { SectionHeader, RevealHeading } from "@/features/landing/components/reveal-heading";
import { ScenarioDemo } from "@/features/landing/components/scenario-demo";
import { roundDownForDisplay } from "@/features/landing/round-down";
import "@/features/landing/landing.css";

// Vrais effectifs, arrondis vers le bas, chacun masqué tant qu'il est sous 10. Base injoignable : l'accueil s'affiche sans eux.
async function headcounts() {
  try {
    const [memberCount, clients] = await Promise.all([
      db.$count(user),
      db.$count(purchase, eq(purchase.season, CURRENT_SEASON)),
    ]);
    return [
      { formatNumber: roundDownForDisplay(memberCount), label: "inscrits" },
      { formatNumber: roundDownForDisplay(clients), label: "clients cette saison" },
    ].filter((c) => c.formatNumber > 0);
  } catch {
    return [];
  }
}

export default async function HomePage() {
  if (await getSession()) redirect("/dossier");
  const [counts, offer] = await Promise.all([headcounts(), getOffer(undefined)]);
  return (
    <>
      <main className="accueil flex-1 overflow-x-clip">
        <MascotDirector />
        <section className="accueil-hero page-container" aria-labelledby="accroche">
          <div className="premier-ecran">
            <div className="ouverture">
              <h1 id="accroche" className="heading">
                Chaque euro s’explique.
              </h1>
              <p className="lede">
                Limpidia estime votre impôt sur le revenu et vous montre d’où vient chaque euro.
              </p>
            </div>
            <CalculDirect isOpen={isSignUpOpen()} />
          </div>
          <ul className="preuves">
            {counts.map((c, i) => (
              <li key={c.label} className="entre" style={{ "--i": i } as React.CSSProperties}>
                <span className="numeral">
                  <AccountPage value={c.formatNumber} />+
                </span>
                {c.label}
              </li>
            ))}
            <li className="entre" style={{ "--i": counts.length } as React.CSSProperties}>
              <span className="numeral">0 €</span>pour calculer votre impôt
            </li>
          </ul>
        </section>

        <section className="bande" aria-labelledby="garde">
          <div className="page-container">
            <SectionHeader id="garde" text="Votre dossier," emphasis="gardé sous clé.">
              Chaque valeur s’enregistre aussitôt, chiffrée dans votre navigateur. Faites glisser le
              cadenas.
            </SectionHeader>
            <EncryptionDemo />
          </div>
        </section>

        <section className="volee page-container" aria-labelledby="comparer">
          <SectionHeader id="comparer" text="Comparez avant" emphasis="de décider.">
            Cochez une idée et voyez ce qu’elle change sur votre impôt. Votre dossier, lui, ne bouge
            pas.
          </SectionHeader>
          <ScenarioDemo />
        </section>

        <div className="ruban">
          {/* eslint-disable-next-line @next/next/no-img-element -- décor vectoriel */}
          <img src="/watermark.svg" alt="" className="watermark" />
        </div>

        <section className="volee page-container" aria-labelledby="remplir">
          <SectionHeader id="remplir" text="Le site des impôts," emphasis="rempli pour vous.">
            Un clic sur l’extension, et votre dossier se reporte tout seul. Bientôt disponible.
          </SectionHeader>
          <AutofillDemo />
        </section>

        {billingEnabled && (
          <section className="volee page-container" aria-labelledby="tarifs">
            <SectionHeader id="tarifs" text="Gratuit pour calculer," emphasis="Plus pour décider.">
              Un seul paiement par saison. Aucun abonnement.
            </SectionHeader>
            <Plans offer={offer} member={null} headingLevel="h3" />
          </section>
        )}

        <section className="bande cloture" aria-labelledby="commencer">
          {/* eslint-disable-next-line @next/next/no-img-element -- décor vectoriel */}
          <img src="/watermark.svg" alt="" className="watermark" />
          <div className="page-container">
            <RevealHeading id="commencer" text="Votre impôt," emphasis="enfin limpide." />
            <FinalCall isOpen={isSignUpOpen()} />
          </div>
        </section>
      </main>
    </>
  );
}
