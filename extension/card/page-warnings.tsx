import type { ReactNode } from "react";

import { simplifiedFormUrl } from "@/config/official-simulator";
import { TAX_YEARS } from "@/features/tax-engine/tax-years";
import { type SimulatorPage } from "@extension/simulator/simulator-page";

const [TAX_FILE_YEAR] = TAX_YEARS;

/** They inform and never block: the member may have chosen this page on purpose. */
export function PageWarnings({ page }: { page: SimulatorPage }) {
  return (
    <>
      {!page.isSimplified && (
        <Warning>
          Vous êtes sur le modèle complet. L’extension est prévue pour le{" "}
          <FormLink>modèle simplifié</FormLink>.
        </Warning>
      )}
      {page.taxYear !== TAX_FILE_YEAR && (
        <Warning>
          Cette page calcule l’impôt {page.taxYear}. Votre dossier porte sur{" "}
          <FormLink>l’impôt {TAX_FILE_YEAR}</FormLink>.
        </Warning>
      )}
    </>
  );
}

const Warning = ({ children }: { children: ReactNode }) => (
  <p className="mt-4 text-center text-accent">{children}</p>
);

const FormLink = ({ children }: { children: ReactNode }) => (
  <a href={simplifiedFormUrl(TAX_FILE_YEAR)} target="_top" className="underline">
    {children}
  </a>
);
