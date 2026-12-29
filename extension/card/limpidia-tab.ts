import { RETURN_TO_SIMULATOR } from "@/features/autofill/extension-message";
import { LIMPIDIA_PAGES, LIMPIDIA_URL } from "@extension/config";

/** In the tab where Limpidia is already open, or in a new one. Returns its id. */
export async function showLimpidia(page: string) {
  const url = `${LIMPIDIA_URL}${page}`;
  const [open] = await chrome.tabs.query({ url: `${LIMPIDIA_URL}/*` });
  if (open?.id === undefined) return (await chrome.tabs.create({ url })).id;
  await chrome.tabs.update(open.id, { url });
  await focusTab(open);
  return open.id;
}

/** Shows the tab of Limpidia as the member left it, or opens the site. */
export async function openLimpidia() {
  const [open] = await chrome.tabs.query({ url: `${LIMPIDIA_URL}/*` });
  if (open) await focusTab(open);
  else await chrome.tabs.create({ url: LIMPIDIA_URL });
}

async function focusTab({ id, windowId }: chrome.tabs.Tab) {
  if (id === undefined) return;
  await chrome.tabs.update(id, { active: true });
  await chrome.windows.update(windowId, { focused: true });
}

/**
 * Shows Limpidia for the member to sign in or unlock their tax file, then the simulator again when they ask for it.
 * False when they close the tab or give up.
 */
export async function waitForReturn(signal: AbortSignal): Promise<boolean> {
  const simulatorTab = await chrome.tabs.getCurrent();
  const limpidiaTabId = await showLimpidia(LIMPIDIA_PAGES.signIn);
  if (limpidiaTabId === undefined) return false;

  return new Promise((resolve) => {
    const finish = (isBack: boolean) => {
      chrome.runtime.onMessageExternal.removeListener(onMessage);
      chrome.tabs.onRemoved.removeListener(onRemoved);
      resolve(isBack);
    };
    const onRemoved = (tabId: number) => {
      if (tabId === limpidiaTabId) finish(false);
    };
    // Only the tab opened above counts
    const onMessage = (
      message: unknown,
      { origin, tab }: chrome.runtime.MessageSender,
      acknowledge: (isReceived: boolean) => void,
    ) => {
      if (message !== RETURN_TO_SIMULATOR) return;
      if (origin !== LIMPIDIA_URL || tab?.id !== limpidiaTabId) return;
      acknowledge(true);
      if (simulatorTab) void focusTab(simulatorTab);
      finish(true);
    };
    chrome.runtime.onMessageExternal.addListener(onMessage);
    chrome.tabs.onRemoved.addListener(onRemoved);
    signal.addEventListener("abort", () => finish(false), { once: true });
  });
}
