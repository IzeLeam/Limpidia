import type { Metadata } from "next";

import { EARLY_PRICE_ID } from "@/features/billing/config";
import { CURRENT_SEASON } from "@/features/billing/season";
import { termsOfSale } from "@/features/billing/terms-of-sale";
import { LegalPage } from "@/features/legal/components/legal-page";
import { LinkedText } from "@/features/legal/components/linked-text";
import { Paragraph, ProseSection } from "@/features/legal/components/prose";

export const metadata: Metadata = { title: "Conditions de vente" };

export default function TermsOfSalePage() {
  return (
    <LegalPage title="Conditions de vente">
      {termsOfSale(CURRENT_SEASON, !!EARLY_PRICE_ID).map(({ id, title, texts }) => (
        <ProseSection key={title} id={id} title={title}>
          {texts.map((text) => (
            <Paragraph key={text}>
              <LinkedText text={text} />
            </Paragraph>
          ))}
        </ProseSection>
      ))}
    </LegalPage>
  );
}
