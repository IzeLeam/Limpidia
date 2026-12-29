import { useState } from "react";

import { Button } from "@/components/ui/button";

import { readTaxFile } from "./limpidia-tab";
import { Step } from "./step";

export function AutofillStep() {
  const [boxCount, setBoxCount] = useState<number>();
  const [isReading, setReading] = useState(false);

  async function read() {
    setReading(true);
    const taxFile = await readTaxFile();
    setBoxCount(taxFile?.fields.length);
    setReading(false);
  }

  if (isReading) return <Step title="Lecture de votre dossier…" />;
  // Writing them in the page comes with the next step of the extension
  if (boxCount) return <Step title={`${boxCount} cases reçues.`} />;
  return (
    <Step title="Votre dossier est prêt à reporter.">
      <Button variant="primary" className="w-full" onClick={read}>
        Remplir la page
      </Button>
    </Step>
  );
}
