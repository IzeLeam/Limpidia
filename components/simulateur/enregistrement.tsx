"use client";
import { useEffect, useRef, useState } from "react";

export type EtatEnregistrement = "enregistre" | "en-cours" | "erreur";

// Enregistre automatiquement `corps` (JSON) peu après chaque changement, une requête à la fois et dans l'ordre.
// `preparer` en fait le corps envoyé (chiffré dans le navigateur) ; les comparaisons portent sur `corps` en clair.
// Un changement encore en attente part quand l'onglet est masqué ou fermé (keepalive).
export function useEnregistrement<T>(url: string, methode: "PUT" | "PATCH", corps: T, preparer: (corps: T) => Promise<unknown>) {
  const json = JSON.stringify(corps);
  const enregistre = useRef(json); // dernière version acceptée par le serveur (l'état initial vient de lui)
  const enAttente = useRef(json);
  const file = useRef(Promise.resolve());
  const [etat, setEtat] = useState<EtatEnregistrement>("enregistre");
  const [erreur, setErreur] = useState("");

  const envoyer = (texte: string, keepalive = false) => {
    file.current = file.current.then(async () => {
      if (texte === enregistre.current) return;
      try {
        const body = JSON.stringify(await preparer(JSON.parse(texte)));
        const rep = await fetch(url, { method: methode, headers: { "content-type": "application/json" }, body, keepalive });
        if (!rep.ok) throw new Error((await rep.json().catch(() => null))?.erreur ?? "Enregistrement impossible.");
        enregistre.current = texte;
        if (enAttente.current === texte) setEtat("enregistre");
      } catch (e) {
        setEtat("erreur");
        setErreur(e instanceof Error && e.message !== "Failed to fetch" ? e.message : "Connexion perdue : les dernières modifications ne sont pas enregistrées.");
      }
    });
  };

  useEffect(() => {
    enAttente.current = json;
    if (json === enregistre.current) return;
    setEtat("en-cours");
    const t = setTimeout(() => envoyer(json), 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [json]);

  useEffect(() => {
    const vider = () => {
      if (document.visibilityState === "hidden" && enAttente.current !== enregistre.current) envoyer(enAttente.current, true);
    };
    document.addEventListener("visibilitychange", vider);
    return () => document.removeEventListener("visibilitychange", vider);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { etat, erreur };
}

const PASTILLE: Record<EtatEnregistrement, string> = {
  enregistre: "bg-sage",
  "en-cours": "bg-(--accent) animate-pulse",
  erreur: "bg-danger",
};

export function Statut({ etat, erreur }: { etat: EtatEnregistrement; erreur: string }) {
  return (
    <span role="status" className={`inline-flex items-center gap-2 text-sm ${etat === "erreur" ? "text-danger" : "text-muted"}`}>
      <span className={`size-2 shrink-0 rounded-full ${PASTILLE[etat]}`} aria-hidden />
      {etat === "enregistre" ? "Enregistré" : etat === "en-cours" ? "Enregistrement…" : erreur}
    </span>
  );
}
