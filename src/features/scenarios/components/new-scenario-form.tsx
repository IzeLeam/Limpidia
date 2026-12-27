"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { NOM_MAX } from "@/config/limits";
import { chiffrer, contexteComparaison } from "@/features/vault/crypto";
import { useCoffre } from "@/features/vault/components/vault-gate";

const SUGGESTIONS = ["Rattacher un enfant", "Opter pour le barème", "Faire un don", "Frais réels"];

export function NouvelleComparaison({ suggestions }: { suggestions?: boolean }) {
  const router = useRouter();
  const { dek, userId } = useCoffre();
  const [pending, setPending] = useState(false);
  const [erreur, setErreur] = useState("");
  const champ = useRef<HTMLInputElement>(null);

  async function creer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setErreur("");
    const nom = String(new FormData(e.currentTarget).get("nom")).trim().slice(0, NOM_MAX) || "Comparaison";
    // l'id entre dans le contexte chiffré : il est choisi ici, avant de chiffrer
    const id = crypto.randomUUID();
    const donnees = await chiffrer(dek, { nom, modifications: {} }, contexteComparaison(userId, id));
    const rep = await fetch("/api/scenarios", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, donnees }),
    }).catch(() => null);
    const corps = await rep?.json().catch(() => null);
    if (!rep?.ok || !corps?.id) {
      setPending(false);
      return setErreur(corps?.erreur ?? "Création impossible. Réessayez.");
    }
    router.push(`/comparaisons/${corps.id}`);
  }

  return (
    <form onSubmit={creer} className="space-y-3">
      <label htmlFor="nom" className="titre block text-[22px]">Nouvelle comparaison</label>
      <div className="flex flex-wrap items-center gap-2">
        <input ref={champ} id="nom" name="nom" required maxLength={NOM_MAX} placeholder="Ex. : rattacher Léa au foyer" className="input w-full max-w-md" />
        <button className="btn btn-primary" disabled={pending}>Créer</button>
      </div>
      {suggestions && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Exemples de comparaisons">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              className="h-9 cursor-pointer rounded-[3px] border border-dashed border-(--field-border) px-3 text-sm text-muted transition-colors hover:border-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-sage"
              onClick={() => {
                if (!champ.current) return;
                champ.current.value = s;
                champ.current.focus();
              }}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      {erreur && <p role="alert" className="text-sm text-danger">{erreur}</p>}
    </form>
  );
}
