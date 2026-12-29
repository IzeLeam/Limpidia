import { useState } from "react";

import { type TaxFileMessage } from "@/features/autofill/extension-message";
import { type AutofillReport, type AutofillUpdate } from "@extension/messages";

import { readTaxFile } from "./limpidia-tab";

type AutofillState =
  | { step: "idle" }
  | { step: "reading" }
  | { step: "already-typed"; boxCount: number; taxFile: TaxFileMessage }
  | { step: "filling"; filledCount: number; boxCount: number }
  | { step: "done"; report: AutofillReport; taxFile: TaxFileMessage };

/** From the click to the report. The tax file is read again each time, and never stored. */
export function useAutofill() {
  const [state, setState] = useState<AutofillState>({ step: "idle" });

  async function fill(taxFile: TaxFileMessage, canReplace: boolean) {
    const tab = await chrome.tabs.getCurrent();
    if (tab?.id === undefined) return;
    const port = chrome.tabs.connect(tab.id, { frameId: 0 });
    port.onMessage.addListener((update: AutofillUpdate) => {
      if (update.type === "progress") return setState({ step: "filling", ...update });
      if (update.type === "done") setState({ step: "done", report: update, taxFile });
      else setState({ step: "already-typed", boxCount: update.boxCount, taxFile });
      port.disconnect();
    });
    port.postMessage({ fields: taxFile.fields, canReplace });
  }

  async function start() {
    setState({ step: "reading" });
    const taxFile = await readTaxFile();
    if (taxFile) await fill(taxFile, false);
    else setState({ step: "idle" });
  }

  return {
    state,
    start,
    replace: (taxFile: TaxFileMessage) => fill(taxFile, true),
    cancel: () => setState({ step: "idle" }),
  };
}
