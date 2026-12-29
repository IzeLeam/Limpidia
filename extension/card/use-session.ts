import { useCallback, useEffect, useState } from "react";

import { READ_SESSION, type SessionStatus } from "@extension/messages";

const askSession = (): Promise<SessionStatus> =>
  chrome.runtime.sendMessage(READ_SESSION).catch(() => "unreachable" as const);

/** Whether the member is signed in to Limpidia, read again each time they come back to the tab. */
export function useSession() {
  const [status, setStatus] = useState<SessionStatus | "checking">("checking");
  const refresh = useCallback(() => void askSession().then(setStatus), []);

  useEffect(() => {
    const refreshWhenVisible = () => document.visibilityState === "visible" && refresh();
    refresh();
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => document.removeEventListener("visibilitychange", refreshWhenVisible);
  }, [refresh]);

  return { status, refresh };
}
