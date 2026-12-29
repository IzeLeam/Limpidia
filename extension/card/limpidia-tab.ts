import { type TaxFileMessage, taxFileMessage } from "@/features/autofill/extension-message";
import { LIMPIDIA_PAGES, LIMPIDIA_URL } from "@extension/config";

/** Long enough for the page to load and answer by itself. */
const SILENT_MS = 4000;

/** In the tab where Limpidia is already open, or in a new one. */
export async function showLimpidia(page: string) {
  const url = `${LIMPIDIA_URL}${page}`;
  const [open] = await chrome.tabs.query({ url: `${LIMPIDIA_URL}/*` });
  if (open?.id === undefined) return void chrome.tabs.create({ url });
  await chrome.tabs.update(open.id, { url, active: true });
  await chrome.windows.update(open.windowId, { focused: true });
}

/**
 * Has Limpidia open the tax file in a background tab and send its boxes. The tab comes to the front only when the
 * member has something to do there. Null when they close it.
 */
export async function readTaxFile(): Promise<TaxFileMessage | null> {
  const [simulatorTab, { id: limpidiaTabId }] = await Promise.all([
    chrome.tabs.getCurrent(),
    chrome.tabs.create({ url: `${LIMPIDIA_URL}${LIMPIDIA_PAGES.autofill}`, active: false }),
  ]);
  if (limpidiaTabId === undefined) return null;

  return new Promise((resolve) => {
    const timer = setTimeout(
      () => void chrome.tabs.update(limpidiaTabId, { active: true }),
      SILENT_MS,
    );
    const finish = (taxFile: TaxFileMessage | null) => {
      clearTimeout(timer);
      chrome.runtime.onMessageExternal.removeListener(onMessage);
      chrome.tabs.onRemoved.removeListener(onRemoved);
      resolve(taxFile);
    };
    const onRemoved = (tabId: number) => {
      if (tabId === limpidiaTabId) finish(null);
    };
    // Only the answer of the tab opened above counts
    const onMessage = (message: unknown, sender: chrome.runtime.MessageSender) => {
      if (sender.origin !== LIMPIDIA_URL || sender.tab?.id !== limpidiaTabId) return;
      const { data } = taxFileMessage.safeParse(message);
      if (!data) return;
      finish(data);
      if (simulatorTab?.id !== undefined)
        void chrome.tabs.update(simulatorTab.id, { active: true });
      void chrome.tabs.remove(limpidiaTabId);
    };
    chrome.runtime.onMessageExternal.addListener(onMessage);
    chrome.tabs.onRemoved.addListener(onRemoved);
  });
}
