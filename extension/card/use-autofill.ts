import { useRef, useState } from "react";

import { type TaxFileMessage } from "@/features/autofill/extension-message";
import { type AutofillReport, type AutofillUpdate, READ_TAX_FILE } from "@extension/messages";

import { waitForReturn } from "./limpidia-tab";

const askTaxFile = (): Promise<TaxFileMessage | null> =>
  chrome.runtime.sendMessage(READ_TAX_FILE).catch(() => null);

type AutofillState =
  | { step: "idle" }
  | { step: "reading" }
  /** The member signs in, or unlocks their tax file, in the tab of Limpidia. */
  | { step: "waiting" }
  | { step: "already-typed"; boxCount: number; taxFile: TaxFileMessage }
  | { step: "filling"; filledCount: number; boxCount: number }
  | { step: "done"; report: AutofillReport; taxFile: TaxFileMessage };

export type Autofill = ReturnType<typeof useAutofill>;

/** From the click to the report. The tax file is read again each time, and never stored. */
export function useAutofill() {
  const [state, setState] = useState<AutofillState>({ step: "idle" });
  const visit = useRef<AbortController>(null);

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

  /** Without anything to see when all is ready; otherwise the member goes through Limpidia first. */
  async function start({ isSignedIn }: { isSignedIn: boolean }) {
    const { signal } = (visit.current = new AbortController());
    setState({ step: "reading" });
    let taxFile = isSignedIn ? await askTaxFile() : null;
    if (!taxFile) {
      setState({ step: "waiting" });
      if (!(await waitForReturn(signal))) return setState({ step: "idle" });
      setState({ step: "reading" });
      taxFile = await askTaxFile();
    }
    if (taxFile) await fill(taxFile, false);
    else setState({ step: "idle" });
  }

  function cancel() {
    visit.current?.abort();
    setState({ step: "idle" });
  }

  return {
    state,
    start,
    replace: (taxFile: TaxFileMessage) => fill(taxFile, true),
    cancel,
  };
}
