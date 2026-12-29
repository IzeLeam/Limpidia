import { z } from "zod";

import { simplifiedFormUrl } from "@/config/official-simulator";
import { TAX_YEARS } from "@/features/tax-engine/tax-years";

import { LIMPIDIA_URL } from "./config";
import { type Access, READ_ACCESS, TOGGLE_CARD } from "./messages";

const plusAccess = z.object({ hasAccess: z.boolean() });

// Asked from here and not from the card: framed in another site, the card would not send Limpidia's cookies
async function readAccess(): Promise<Access> {
  try {
    const response = await fetch(`${LIMPIDIA_URL}/api/plus-access`, {
      credentials: "include",
      cache: "no-store",
    });
    if (response.status === 401) return "signed-out";
    if (!response.ok) return "unreachable";
    return plusAccess.parse(await response.json()).hasAccess ? "ready" : "without-plus";
  } catch {
    return "unreachable";
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message !== READ_ACCESS) return false;
  void readAccess().then(sendResponse);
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
