import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { type AutosaveStatus } from "@/components/ui/autosave-indicator";
import { ApiError, callApi, messageOf } from "@/lib/api-client";

import { revisionOf } from "./ciphertext-version";

const DELAY_MS = 600;
const REFUSED = "Enregistrement impossible.";
const OFFLINE = "Connexion perdue : les dernières modifications ne sont pas enregistrées.";

const messageFor = (error: unknown) =>
  error instanceof ApiError && error.status === undefined ? OFFLINE : messageOf(error, REFUSED);

/**
 * Encrypts and saves `content` shortly after each change, one request at a time and in order.
 * `savedCiphertext` is what the server had when the page was read, null before the first save. Every request names what
 * it replaces: a tax file changed in another tab is never overwritten, the server refuses instead.
 */
export function useAutosave<T>({
  path,
  method,
  content,
  savedCiphertext,
  encrypt,
}: {
  path: `/api/${string}`;
  method: "PUT" | "PATCH";
  content: T;
  savedCiphertext: string | null;
  encrypt: (content: T) => Promise<string>;
}) {
  const router = useRouter();
  const json = JSON.stringify(content);
  const savedJson = useRef(json);
  const latestJson = useRef(json);
  // What the server may hold: the last block it confirmed, then those whose answer was lost with the connection
  const revisions = useRef(savedCiphertext ? [revisionOf(savedCiphertext)] : []);
  const hasSaved = useRef(false);
  const queue = useRef(Promise.resolve());
  const [status, setStatus] = useState<AutosaveStatus>("saved");
  const [error, setError] = useState("");

  const save = useEffectEvent((keepalive: boolean) => {
    const send = async () => {
      try {
        if (json !== savedJson.current) {
          const ciphertext = await encrypt(content);
          const replaces = revisions.current;
          revisions.current = [...replaces, revisionOf(ciphertext)];
          const body = { ciphertext, replaces };
          await callApi(path, { method, body, keepalive, fallback: REFUSED });
          revisions.current = [revisionOf(ciphertext)];
          savedJson.current = json;
          hasSaved.current = true;
        }
        if (latestJson.current === json) setStatus("saved");
      } catch (failure) {
        setStatus("error");
        setError(messageFor(failure));
      }
    };
    queue.current = queue.current.then(send);
  });

  // Another page of the site: what is waiting leaves now, then the pages kept by the router are read again
  const leave = useEffectEvent(async () => {
    save(true);
    await queue.current;
    if (hasSaved.current) router.refresh();
  });
  useEffect(() => () => void leave(), []);

  useEffect(() => {
    if (json === latestJson.current) return;
    latestJson.current = json;
    // Even back to the saved content: another one may be on its way
    setStatus("saving");
    const timer = setTimeout(() => save(false), DELAY_MS);
    return () => clearTimeout(timer);
  }, [json]);

  // The tab may never come back: what is still waiting leaves now, and outlives the page
  useEffect(() => {
    const saveWhenHidden = () => {
      if (document.visibilityState === "hidden") save(true);
    };
    document.addEventListener("visibilitychange", saveWhenHidden);
    return () => document.removeEventListener("visibilitychange", saveWhenHidden);
  }, []);

  return { status, error };
}
