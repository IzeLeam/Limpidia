import { type TaxFileMessage, taxFileMessage } from "@/features/autofill/extension-message";
import { LIMPIDIA_PAGES, LIMPIDIA_URL } from "@extension/config";

const HIDDEN_PAGE = "hidden-page.html";
/** Beyond that, the member had better see what Limpidia shows. */
const LONGEST_WAIT_MS = 8000;

let deliver: ((taxFile: TaxFileMessage | null) => void) | undefined;
let reading: Promise<TaxFileMessage | null> | undefined;

/** The hidden page is in no tab: a page that the member opened, even on Limpidia, is not listened to. */
export const isReadingPage = ({ url, tab }: chrome.runtime.MessageSender) =>
  !tab && url === `${LIMPIDIA_URL}${LIMPIDIA_PAGES.reading}`;

/** What Limpidia sends. Anything that is not a tax file counts as none. */
export function receiveTaxFile(message: unknown, sender: chrome.runtime.MessageSender) {
  if (isReadingPage(sender)) deliver?.(taxFileMessage.safeParse(message).data ?? null);
}

async function readOnce() {
  // Left behind if Chrome stopped the extension during a reading
  const [leftover] = await chrome.runtime.getContexts({
    contextTypes: [chrome.runtime.ContextType.OFFSCREEN_DOCUMENT],
  });
  if (leftover) await chrome.offscreen.closeDocument();

  const answer = new Promise<TaxFileMessage | null>((resolve) => {
    deliver = resolve;
    setTimeout(() => resolve(null), LONGEST_WAIT_MS);
  });
  await chrome.offscreen.createDocument({
    url: HIDDEN_PAGE,
    reasons: [chrome.offscreen.Reason.DOM_SCRAPING],
    justification: "Lire le dossier Limpidia du membre sans ouvrir d'onglet.",
  });
  try {
    return await answer;
  } finally {
    deliver = undefined;
    await chrome.offscreen.closeDocument();
  }
}

/** Has Limpidia open the tax file out of sight. Null when the member must first do something there. */
export function readTaxFile(): Promise<TaxFileMessage | null> {
  // Chrome allows one hidden document: two cards that ask together share it
  reading ??= readOnce()
    .catch(() => null)
    .finally(() => {
      reading = undefined;
    });
  return reading;
}
