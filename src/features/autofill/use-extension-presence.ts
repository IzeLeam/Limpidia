import { useEffect, useState } from "react";

import { EXTENSION_ID } from "@/config/extension";

export type ExtensionPresence = "checking" | "installed" | "missing" | "unsupported";

/** Only the browsers built on Chrome have it. On a phone they take no extension. */
type ChromiumNavigator = Navigator & { userAgentData?: { mobile: boolean } };

async function findExtension(): Promise<ExtensionPresence> {
  try {
    // Chrome refuses the message when the extension is not there. The extension ignores it: it is not a tax file
    if (window.chrome?.runtime) {
      await window.chrome.runtime.sendMessage(EXTENSION_ID, null);
      return "installed";
    }
  } catch {
    // Another extension answers to this site, not ours
  }
  const { userAgentData } = navigator as ChromiumNavigator;
  return userAgentData?.mobile === false ? "missing" : "unsupported";
}

/** Whether our extension is in this browser, asked again when the member comes back from the Chrome Web Store. */
export function useExtensionPresence() {
  const [presence, setPresence] = useState<ExtensionPresence>("checking");
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") void findExtension().then(setPresence);
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, []);
  return presence;
}
