import { requireSession } from "@/lib/session";
import { aMotDePasse, lireCle, lireDossier, listerComparaisons } from "@/lib/dossiers";
import { aAcces } from "@/lib/paiement";
import { SiteHeader } from "@/components/site-header";
import { Coffre } from "@/components/coffre";
import { ListeComparaisons } from "@/components/simulateur/liste-comparaisons";

export const metadata = { title: "Comparaisons" };

export default async function PageComparaisons() {
  const { user } = await requireSession();
  const [cle, hasPassword, dossier, comparaisons, acces] = await Promise.all([
    lireCle(user.id), aMotDePasse(user.id), lireDossier(user.id), listerComparaisons(user.id), aAcces(user.id),
  ]);

  return (
    <>
      <SiteHeader user={user} />
      <main className="simu cadre flex-1 pt-6 pb-24">
        <h1 className="titre text-[clamp(2.25rem,3.4vw,3rem)]">Comparaisons</h1>
        {comparaisons.length === 0 && (
          <p className="mt-3 max-w-[72ch] text-[17px] text-muted">
            Et si vous faisiez un don, ou rattachiez un enfant ? L&apos;écart s&apos;affiche, votre dossier ne change pas.
          </p>
        )}
        <Coffre userId={user.id} cle={cle} hasPassword={hasPassword}>
          <ListeComparaisons dossier={dossier} comparaisons={comparaisons} acces={acces} />
        </Coffre>
      </main>
    </>
  );
}
