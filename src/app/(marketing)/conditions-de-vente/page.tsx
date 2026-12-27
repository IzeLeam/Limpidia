import type { Metadata } from "next";

import { EARLY_PRICE_ID, CURRENT_SEASON } from "@/features/billing/billing";
import { termsOfSale } from "@/features/billing/terms-of-sale";
import { LegalPage } from "@/features/legal/components/legal-page";
import { splitLinks } from "@/lib/email/template";

export const metadata: Metadata = { title: "Conditions de vente" };

export default function TermsOfSalePage() {
  return (
    <LegalPage title="Conditions de vente">
      {termsOfSale(CURRENT_SEASON, !!EARLY_PRICE_ID).map(({ title, texts, id }) => (
        <section key={title} id={id}>
          <h2>{title}</h2>
          {texts.map((t) => (
            <p key={t}>
              {splitLinks(t).map((m, i) =>
                m.url ? (
                  <a key={i} href={m.url}>
                    {m.text}
                  </a>
                ) : (
                  m.text
                ),
              )}
            </p>
          ))}
        </section>
      ))}
    </LegalPage>
  );
}
