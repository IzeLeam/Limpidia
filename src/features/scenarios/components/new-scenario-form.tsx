"use client";
import { useRouter } from "next/navigation";
import { useRef, useState, type SubmitEvent } from "react";

import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { NAME_MAX_LENGTH } from "@/config/limits";
import { encryptScenario } from "@/features/scenarios/scenario-cipher";
import { useVault } from "@/features/vault/vault-context";
import { callApi, messageOf } from "@/lib/api-client";

const SUGGESTIONS = ["Rattacher un enfant", "Opter pour le barème", "Faire un don", "Frais réels"];
const CREATION_FAILED = "Création impossible. Réessayez.";

export function NewScenarioForm({ withSuggestions }: { withSuggestions?: boolean }) {
  const router = useRouter();
  const { dek: key, userId } = useVault();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);

  async function createScenario(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const typedName = nameRef.current?.value.trim().slice(0, NAME_MAX_LENGTH);
    setIsPending(true);
    setError("");
    // Chosen here and not by the server: the id is part of what is encrypted
    const id = crypto.randomUUID();
    const scenario = { name: typedName || "Comparaison", changes: {} };
    try {
      const ciphertext = await encryptScenario(id, scenario, key, userId);
      await callApi("/api/scenarios", {
        method: "POST",
        body: { id, ciphertext },
        fallback: CREATION_FAILED,
      });
      router.push(`/comparaisons/${id}`);
    } catch (failure) {
      setIsPending(false);
      setError(messageOf(failure, CREATION_FAILED));
    }
  }

  function fillName(name: string) {
    if (!nameRef.current) return;
    nameRef.current.value = name;
    nameRef.current.focus();
  }

  return (
    <form onSubmit={createScenario} className="space-y-3">
      <label htmlFor="nom" className="block heading text-[22px]">
        Nouvelle comparaison
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <Input
          ref={nameRef}
          id="nom"
          name="nom"
          required
          maxLength={NAME_MAX_LENGTH}
          placeholder="Ex. : rattacher Léa au foyer"
          className="h-10 max-w-md px-[11px] hover:border-muted"
        />
        <Button variant="primary" disabled={isPending}>
          Créer
        </Button>
      </div>
      {withSuggestions && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Exemples de comparaisons">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              className="h-9 cursor-pointer rounded-[3px] border border-dashed border-field-border px-3 text-sm text-muted transition-colors hover:border-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-sage"
              onClick={() => fillName(suggestion)}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
      <FormError>{error}</FormError>
    </form>
  );
}
