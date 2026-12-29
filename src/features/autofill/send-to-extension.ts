import { EXTENSION_ID } from "@/config/extension";

import { type RETURN_TO_SIMULATOR, type TaxFileMessage } from "./extension-message";

/** Chrome delivers the message to our extension, and to no other. Returns whether it was waiting for it. */
export async function sendToExtension(
  message: TaxFileMessage | null | typeof RETURN_TO_SIMULATOR,
): Promise<boolean> {
  try {
    // `chrome.runtime` is missing when the extension is not installed
    return (await window.chrome?.runtime?.sendMessage(EXTENSION_ID, message)) === true;
  } catch {
    return false;
  }
}
