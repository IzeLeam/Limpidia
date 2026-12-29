import { useCallback, useEffect, useState } from "react";

import { type Access, READ_ACCESS } from "@extension/messages";

const askAccess = (): Promise<Access> =>
  chrome.runtime.sendMessage(READ_ACCESS).catch(() => "unreachable" as const);

/** Whether the member may fill in the page, asked again each time they come back to the tab. */
export function useAccess() {
  const [access, setAccess] = useState<Access | "checking">("checking");

  const refresh = useCallback(async () => {
    const answer = await askAccess();
    // A network failure must not interrupt a page being filled in
    setAccess((current) => (current === "ready" && answer === "unreachable" ? current : answer));
  }, []);

  useEffect(() => {
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    refreshWhenVisible();
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => document.removeEventListener("visibilitychange", refreshWhenVisible);
  }, [refresh]);

  return { access, refresh };
}
