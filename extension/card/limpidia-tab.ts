import { type TaxFileMessage, taxFileMessage } from "@/features/autofill/extension-message";
import { LIMPIDIA_PAGES, LIMPIDIA_URL } from "@extension/config";

/** Long enough for the page to load and answer by itself. */
const SILENT_MS = 4000;

type LimpidiaTab = { id: number | undefined; isNew: boolean };

/** In the tab where Limpidia is already open, or in a new one. */
export async function showLimpidia(page: string): Promise<LimpidiaTab> {
  const url = `${LIMPIDIA_URL}${page}`;
  const [open] = await chrome.tabs.query({ url: `${LIMPIDIA_URL}/*` });
  if (open?.id === undefined) return { id: (await chrome.tabs.create({ url })).id, isNew: true };
  await chrome.tabs.update(open.id, { url });
  await focusTab(open);
  return { id: open.id, isNew: false };
}

/** Shows the tab of Limpidia as the member left it, or opens the site. */
export async function openLimpidia() {
  const [open] = await chrome.tabs.query({ url: `${LIMPIDIA_URL}/*` });
  if (open) await focusTab(open);
  else await chrome.tabs.create({ url: LIMPIDIA_URL });
}

async function openInBackground(page: string): Promise<LimpidiaTab> {
  const { id } = await chrome.tabs.create({ url: `${LIMPIDIA_URL}${page}`, active: false });
  return { id, isNew: true };
}

async function focusTab({ id, windowId }: chrome.tabs.Tab) {
  if (id === undefined) return;
  await chrome.tabs.update(id, { active: true });
  await chrome.windows.update(windowId, { focused: true });
}

/**
 * Has Limpidia open the tax file and send its boxes, then comes back to the simulator. A member already signed in only
 * sees a tab in the background; it comes to the front when they have something to do there. Null when they close it.
 */
export async function readTaxFile({
  isSignedIn,
  onShown,
  signal,
}: {
  isSignedIn: boolean;
  /** The member has to act in the tab of Limpidia. */
  onShown: () => void;
  signal: AbortSignal;
}): Promise<TaxFileMessage | null> {
  const simulatorTab = await chrome.tabs.getCurrent();
  const { id: limpidiaTabId, isNew } = isSignedIn
    ? await openInBackground(LIMPIDIA_PAGES.autofill)
    : await showLimpidia(LIMPIDIA_PAGES.signIn);
  if (limpidiaTabId === undefined) return null;
  if (!isSignedIn) onShown();

  return new Promise((resolve) => {
    const showTab = () => {
      onShown();
      void chrome.tabs.update(limpidiaTabId, { active: true });
    };
    const timer = isSignedIn ? setTimeout(showTab, SILENT_MS) : undefined;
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
    const onMessage = (
      message: unknown,
      sender: chrome.runtime.MessageSender,
      acknowledge: (isReceived: boolean) => void,
    ) => {
      if (sender.origin !== LIMPIDIA_URL || sender.tab?.id !== limpidiaTabId) return;
      const { data } = taxFileMessage.safeParse(message);
      if (!data) return;
      acknowledge(true);
      finish(data);
      if (simulatorTab) void focusTab(simulatorTab);
      // The member's own tab stays open
      if (isNew && !data.keepsTabOpen) void chrome.tabs.remove(limpidiaTabId);
    };
    chrome.runtime.onMessageExternal.addListener(onMessage);
    chrome.tabs.onRemoved.addListener(onRemoved);
    signal.addEventListener("abort", () => finish(null), { once: true });
  });
}
