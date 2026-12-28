import { InkSection, SectionHeader } from "@/features/landing/components/section";

import { EncryptionDemo } from "./encryption-demo";

export function VaultSection() {
  return (
    <InkSection labelledBy="vault">
      <div className="page-container">
        <SectionHeader
          id="vault"
          title="Votre dossier,"
          emphasis="gardé sous clé."
          lead="Chaque valeur s’enregistre aussitôt, chiffrée dans votre navigateur. Faites glisser le cadenas."
          onInk
        />
        <EncryptionDemo />
      </div>
    </InkSection>
  );
}
