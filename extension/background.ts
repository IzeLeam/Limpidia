import { TAX_YEARS } from "@/features/tax-engine/tax-years";

import { LIMPIDIA_URL } from "./config";
import { READ_SESSION, type SessionStatus, TOGGLE_CARD } from "./messages";
import { simplifiedFormUrl } from "./simulator/simulator-page";

// Asked from here and not from the card: framed in another site, the card would not send Limpidia's cookies
async function readSession(): Promise<SessionStatus> {
  try {
    const response = await fetch(`${LIMPIDIA_URL}/api/auth/get-session`, {
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) return "unreachable";
    return (await response.json()) ? "signed-in" : "signed-out";
  } catch {
    return "unreachable";
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message !== READ_SESSION) return false;
  void readSession().then(sendResponse);
  return true; // the answer comes later
});

chrome.action.onClicked.addListener(async ({ id }) => {
  try {
    if (id === undefined) return;
    await chrome.tabs.sendMessage(id, TOGGLE_CARD);
  } catch {
    // No card on this page: take the member to the form
    await chrome.tabs.create({ url: simplifiedFormUrl(TAX_YEARS[0]) });
  }
});
