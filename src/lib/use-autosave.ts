import { useEffect, useEffectEvent, useRef, useState } from "react";

import { ApiError, callApi, messageOf } from "./api-client";

const DELAY_MS = 600;
const REFUSED = "Enregistrement impossible.";
const OFFLINE = "Connexion perdue : les dernières modifications ne sont pas enregistrées.";

export type AutosaveStatus = "saved" | "saving" | "error";

const messageFor = (error: unknown) =>
  error instanceof ApiError && error.status === undefined ? OFFLINE : messageOf(error, REFUSED);

/**
 * Saves `content` shortly after each change, one request at a time and in order.
 * `toBody` builds what is sent (encrypted in the browser), while changes are detected on the plain content.
 * The first content is taken as already saved: it comes from the server.
 */
export function useAutosave<T>(
  path: `/api/${string}`,
  method: "PUT" | "PATCH",
  content: T,
  toBody: (content: T) => Promise<unknown>,
) {
  const json = JSON.stringify(content);
  const savedJson = useRef(json);
  const latestJson = useRef(json);
  const queue = useRef(Promise.resolve());
  const [status, setStatus] = useState<AutosaveStatus>("saved");
  const [error, setError] = useState("");

  const save = useEffectEvent((keepalive: boolean) => {
    const send = async () => {
      try {
        if (json !== savedJson.current) {
          await callApi(path, {
            method,
            body: await toBody(content),
            keepalive,
            fallback: REFUSED,
          });
          savedJson.current = json;
        }
        if (latestJson.current === json) setStatus("saved");
      } catch (failure) {
        setStatus("error");
        setError(messageFor(failure));
      }
    };
    queue.current = queue.current.then(send);
  });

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
