"use client";
import { useEffect, useRef, useState } from "react";

export type AutosaveStatus = "saved" | "saving" | "error";

// Enregistre automatiquement `corps` (JSON) peu après chaque changement, une requête à la fois et dans l'ordre.
// `preparer` en fait le corps envoyé (chiffré dans le navigateur) ; les comparaisons portent sur `corps` en clair.
// Un changement encore en attente part quand l'onglet est masqué ou fermé (keepalive).
export function useAutosave<T>(
  url: string,
  method: "PUT" | "PATCH",
  body: T,
  prepare: (body: T) => Promise<unknown>,
) {
  const json = JSON.stringify(body);
  const saved = useRef(json); // dernière version acceptée par le serveur (l'état initial vient de lui)
  const pending = useRef(json);
  const file = useRef(Promise.resolve());
  const [status, setEtat] = useState<AutosaveStatus>("saved");
  const [error, setErreur] = useState("");

  const send = (text: string, keepalive = false) => {
    file.current = file.current.then(async () => {
      if (text === saved.current) return;
      try {
        const body = JSON.stringify(await prepare(JSON.parse(text)));
        const rep = await fetch(url, {
          method: method,
          headers: { "content-type": "application/json" },
          body,
          keepalive,
        });
        if (!rep.ok)
          throw new Error(
            (await rep.json().catch(() => null))?.error ?? "Enregistrement impossible.",
          );
        saved.current = text;
        if (pending.current === text) setEtat("saved");
      } catch (e) {
        setEtat("error");
        setErreur(
          e instanceof Error && e.message !== "Failed to fetch"
            ? e.message
            : "Connexion perdue : les dernières modifications ne sont pas enregistrées.",
        );
      }
    });
  };

  useEffect(() => {
    pending.current = json;
    if (json === saved.current) return;
    setEtat("saving");
    const t = setTimeout(() => send(json), 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [json]);

  useEffect(() => {
    const clearQuestion = () => {
      if (document.visibilityState === "hidden" && pending.current !== saved.current)
        send(pending.current, true);
    };
    document.addEventListener("visibilitychange", clearQuestion);
    return () => document.removeEventListener("visibilitychange", clearQuestion);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { status, error };
}

const STATUS_DOT: Record<AutosaveStatus, string> = {
  saved: "bg-sage",
  saving: "bg-(--accent) animate-pulse",
  error: "bg-danger",
};

export function AutosaveIndicator({ status, error }: { status: AutosaveStatus; error: string }) {
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-2 text-sm ${status === "error" ? "text-danger" : "text-muted"}`}
    >
      <span className={`size-2 shrink-0 rounded-full ${STATUS_DOT[status]}`} aria-hidden />
      {status === "saved" ? "Enregistré" : status === "saving" ? "Enregistrement…" : error}
    </span>
  );
}
