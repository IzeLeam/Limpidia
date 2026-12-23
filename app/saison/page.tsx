import Link from "next/link";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { MAX_COMPARAISONS } from "@/lib/limites";
import { SAISON, aAcces, lirePrix, paiementActif } from "@/lib/paiement";
import { SiteHeader } from "@/components/site-header";
import { Acheter } from "@/components/acheter";

export const metadata = { title: "Débloquer la saison" };

export default async function PageSaison({ searchParams }: PageProps<"/saison">) {
  const { user } = await requireSession();
  if (!paiementActif || (await aAcces(user.id))) redirect("/comparaisons");
  // attente : revenu de Stripe avant que le paiement soit confirmé. Pas de bouton, pour ne pas payer deux fois.
  const { attente } = await searchParams;
  const prix = attente ? null : await lirePrix();
  return (
    <>
      <SiteHeader user={user} />
      <main className="cadre flex-1 pt-6 pb-24">
        <h1 className="titre text-[clamp(2.25rem,3.4vw,3rem)]">Débloquer la saison {SAISON}</h1>
        {attente ? (
          <p className="mt-4 max-w-[60ch] text-[17px]">
            Ce paiement n&apos;est pas confirmé. S&apos;il vient d&apos;être fait, l&apos;accès s&apos;ouvrira tout seul : <a href="/saison?attente=1" className="lien">vérifier à nouveau</a>.
          </p>
        ) : (
          <div className="mt-4 max-w-[60ch] text-[17px]">
            <p className="text-muted">Votre dossier et son calcul restent gratuits.</p>
            <ul className="mt-8 divide-y divide-line border-y border-rule">
              <li className="py-4">Jusqu&apos;à {MAX_COMPARAISONS} comparaisons : un don, un enfant, les frais réels, et l&apos;écart ligne par ligne.</li>
              <li className="py-4">La liste des cases à reporter sur impots.gouv.fr, montant par montant.</li>
            </ul>
            {prix ? (
              <>
                <p className="mt-8"><span className="chiffre text-[2.625rem] leading-none font-medium">{prix}</span> <span className="text-muted">une seule fois, sans abonnement</span></p>
                <div className="mt-6"><Acheter prix={prix} /></div>
                <p className="mt-4 text-sm text-muted">
                  Remboursé sur demande pendant 14 jours. En payant, vous acceptez les <Link href="/conditions-de-vente" className="lien">conditions de vente</Link>.
                </p>
              </>
            ) : <p role="alert" className="mt-8">Le paiement ne répond pas. Réessayez dans un instant.</p>}
          </div>
        )}
      </main>
    </>
  );
}
