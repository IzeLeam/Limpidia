import type { Metadata } from "next";
import { PageLegale } from "@/components/page-legale";
import { conditionsDeVente } from "@/lib/conditions";
import { morceaux } from "@/lib/courriel";
import { PRIX_SOUTIEN_ID, SAISON } from "@/lib/paiement";

export const metadata: Metadata = { title: "Conditions de vente" };

export default function ConditionsDeVente() {
  return (
    <PageLegale titre="Conditions de vente">
      {conditionsDeVente(SAISON, !!PRIX_SOUTIEN_ID).map(({ titre, textes, id }) => (
        <section key={titre} id={id}>
          <h2>{titre}</h2>
          {textes.map((t) => <p key={t}>{morceaux(t).map((m, i) => (m.url ? <a key={i} href={m.url}>{m.texte}</a> : m.texte))}</p>)}
        </section>
      ))}
    </PageLegale>
  );
}
