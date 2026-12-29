import { EXTENSION_ID } from "@/config/extension";

import { type TaxFileMessage } from "./extension-message";

/** Hands the boxes to our extension, and to no other. Returns whether it was waiting for them. */
export async function sendToExtension(message: TaxFileMessage): Promise<boolean> {
  try {
    // `chrome.runtime` is missing when the extension is not installed
    return (await window.chrome?.runtime?.sendMessage(EXTENSION_ID, message)) === true;
  } catch {
    return false;
  }
}
