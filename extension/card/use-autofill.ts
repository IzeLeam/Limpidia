import { useRef, useState } from "react";

import { type TaxFileMessage } from "@/features/autofill/extension-message";
import { type AutofillReport, type AutofillUpdate } from "@extension/messages";

import { readTaxFile } from "./limpidia-tab";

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
  const reading = useRef<AbortController>(null);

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

  async function start({ isSignedIn }: { isSignedIn: boolean }) {
    reading.current = new AbortController();
    setState({ step: "reading" });
    const taxFile = await readTaxFile({
      isSignedIn,
      onShown: () => setState({ step: "waiting" }),
      signal: reading.current.signal,
    });
    if (taxFile) await fill(taxFile, false);
    else setState({ step: "idle" });
  }

  function cancel() {
    reading.current?.abort();
    setState({ step: "idle" });
  }

  return {
    state,
    start,
    replace: (taxFile: TaxFileMessage) => fill(taxFile, true),
    cancel,
  };
}
