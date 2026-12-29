import { z } from "zod";

import { simplifiedFormUrl } from "@/config/official-simulator";
import { TAX_YEARS } from "@/features/tax-engine/tax-years";

import { LIMPIDIA_URL } from "./config";
import { readTaxFile, receiveTaxFile } from "./hidden-page/read-tax-file";
import { type Access, READ_ACCESS, READ_TAX_FILE, TOGGLE_CARD } from "./messages";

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

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // The script that lives in the simulator can write here too, and has no business reading a tax file
  if (sender.origin !== location.origin) return false;
  if (message === READ_ACCESS) void readAccess().then(sendResponse);
  else if (message === READ_TAX_FILE) void readTaxFile().then(sendResponse);
  else return false;
  return true; // the answer comes later
});

chrome.runtime.onMessageExternal.addListener(receiveTaxFile);

chrome.action.onClicked.addListener(async ({ id }) => {
  try {
    if (id === undefined) return;
    await chrome.tabs.sendMessage(id, TOGGLE_CARD);
  } catch {
    // No card on this page: take the member to the form
    await chrome.tabs.create({ url: simplifiedFormUrl(TAX_YEARS[0]) });
  }
});
