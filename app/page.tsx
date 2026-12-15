import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { SiteHeader } from "@/components/site-header";
import { CalculDirect } from "@/components/accueil/calcul-direct";
import { Picto } from "@/components/pictos";
import "./accueil.css";

const faits = [
  {
    picto: "dossier",
    titre: "Votre dossier",
    texte: "Toutes les cases de la déclaration : salaires, pensions, revenus fonciers, placements, dons, garde d’enfants. Enregistrées au fil de la saisie, reprises d’une année sur l’autre.",
  },
  {
    picto: "variantes",
    titre: "Vos comparaisons",
    texte: "Rattacher un enfant, opter pour le barème, faire un don : chaque variante reprend votre dossier, sans jamais le modifier, et chiffre l’écart ligne par ligne.",
  },
  {
    picto: "securite",
    titre: "Vos données",
    texte: "Dossier et comparaisons sont chiffrés sur le serveur et liés à votre compte. Personne d’autre n’y accède. Supprimer le compte efface tout.",
  },
] as const;

export default async function Accueil() {
  if (await getSession()) redirect("/dossier");
  return (
    <>
      <SiteHeader />
      <main className="flex-1 overflow-x-clip">
        <section className="cadre accueil-hero" aria-labelledby="accroche">
          <div className="ouverture">
            <h1 id="accroche" className="titre">Chaque euro s’explique.</h1>
            <p className="lede">
              Limpidia calcule votre impôt sur le revenu avec les règles du simulateur officiel, et vous montre d’où vient chaque euro.
            </p>
          </div>
          <CalculDirect />
        </section>

        <section className="bande" aria-labelledby="dossier">
          {/* eslint-disable-next-line @next/next/no-img-element -- décor vectoriel */}
          <img src="/filigrane.svg" alt="" className="filigrane" />
          <div className="cadre bande-grille">
            <div>
              <h2 id="dossier" className="titre">Un dossier qui n’appartient <em>qu’à vous.</em></h2>
              <div className="cta">
                <Link href="/login" className="btn">Se connecter</Link>
                <span>Gratuit, sur invitation.</span>
              </div>
            </div>
            <ul className="faits">
              {faits.map((f) => (
                <li key={f.titre}>
                  <Picto nom={f.picto} />
                  <h3 className="titre">{f.titre}</h3>
                  <p>{f.texte}</p>
                </li>
              ))}
            </ul>
          </div>
          <footer className="cadre bande-pied">
            <span className="marque" role="img" aria-label="Limpidia" />
            <p>Simulation indicative, sans valeur d’avis d’imposition. Limpidia applique les règles du simulateur officiel ; ce n’est pas l’administration fiscale.</p>
          </footer>
        </section>
      </main>
    </>
  );
}
