"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { NAME_MAX_LENGTH } from "@/config/limits";
import { useVault } from "@/features/vault/components/vault-gate";
import { encrypt, scenarioContext } from "@/features/vault/crypto";

const SUGGESTIONS = ["Rattacher un enfant", "Opter pour le barème", "Faire un don", "Frais réels"];

export function NewScenarioForm({ suggestions }: { suggestions?: boolean }) {
  const router = useRouter();
  const { dek, userId } = useVault();
  const [pending, setPending] = useState(false);
  const [error, setErreur] = useState("");
  const field = useRef<HTMLInputElement>(null);

  async function createVault(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setErreur("");
    const name =
      String(new FormData(e.currentTarget).get("nom")).trim().slice(0, NAME_MAX_LENGTH) ||
      "Comparaison";
    // l'id entre dans le contexte chiffré : il est choisi ici, avant de chiffrer
    const id = crypto.randomUUID();
    const ciphertext = await encrypt(dek, { name, changes: {} }, scenarioContext(userId, id));
    const rep = await fetch("/api/scenarios", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, ciphertext }),
    }).catch(() => null);
    const body = await rep?.json().catch(() => null);
    if (!rep?.ok || !body?.id) {
      setPending(false);
      return setErreur(body?.error ?? "Création impossible. Réessayez.");
    }
    router.push(`/comparaisons/${body.id}`);
  }

  return (
    <form onSubmit={createVault} className="space-y-3">
      <label htmlFor="nom" className="block heading text-[22px]">
        Nouvelle comparaison
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={field}
          id="nom"
          name="nom"
          required
          maxLength={NAME_MAX_LENGTH}
          placeholder="Ex. : rattacher Léa au foyer"
          className="input w-full max-w-md"
        />
        <button className="btn btn-primary" disabled={pending}>
          Créer
        </button>
      </div>
      {suggestions && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Exemples de comparaisons">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              className="h-9 cursor-pointer rounded-[3px] border border-dashed border-(--field-border) px-3 text-sm text-muted transition-colors hover:border-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-sage"
              onClick={() => {
                if (!field.current) return;
                field.current.value = s;
                field.current.focus();
              }}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
