import type { Metadata } from "next";
import { PageLegale } from "@/features/legal/components/legal-page";
import { conditionsDeVente } from "@/features/billing/terms-of-sale";
import { morceaux } from "@/lib/email/template";
import { PRIX_SOUTIEN_ID, SAISON } from "@/features/billing/billing";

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
