import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ComponentProps } from "react";

import { AutosaveIndicator } from "@/components/ui/autosave-indicator";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-field";
import { NAME_MAX_LENGTH } from "@/config/limits";
import { callApi } from "@/lib/api-client";

const DELETION_FAILED = "Suppression impossible. Réessayez.";

/** Name of the scenario, edited in place, and what can be done with the scenario as a whole. */
export function ScenarioHeader({
  id,
  name,
  onNameChange,
  savedName,
  autosave,
}: {
  id: string;
  name: string;
  onNameChange: (name: string) => void;
  /** The name it keeps when the field is empty. */
  savedName: string;
  autosave: ComponentProps<typeof AutosaveIndicator>;
}) {
  const router = useRouter();
  const [deletionError, setDeletionError] = useState("");

  async function deleteScenario() {
    if (!confirm(`Supprimer la comparaison « ${savedName} » ?`)) return;
    try {
      await callApi(`/api/scenarios/${id}`, { method: "DELETE", fallback: DELETION_FAILED });
    } catch {
      setDeletionError(DELETION_FAILED);
      return;
    }
    router.push("/comparaisons");
    router.refresh();
  }

  return (
    <>
      <BackLink />
      <div className="mt-4 mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="w-full max-w-3xl">
          <label htmlFor="nom-comparaison" className="sr-only">
            Nom de la comparaison
          </label>
          <input
            id="nom-comparaison"
            value={name}
            maxLength={NAME_MAX_LENGTH}
            onChange={(event) => onNameChange(event.target.value)}
            className="-ml-1 w-full rounded-t-[2px] border-b-2 border-rule px-1 pt-0.5 pb-1 font-serif text-[clamp(30px,3.2vw,44px)]/[1.15] font-[450] tracking-[-0.012em] transition-colors duration-150 hover:border-copper hover:bg-accent-wash focus:border-copper focus:bg-accent-wash focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sage"
          />
        </div>
        <div className="flex items-center gap-5">
          <AutosaveIndicator {...autosave} />
          <Button
            type="button"
            variant="quiet"
            className="px-3 text-danger"
            onClick={deleteScenario}
          >
            Supprimer
          </Button>
        </div>
        <FormError className="w-full">{deletionError}</FormError>
      </div>
    </>
  );
}

function BackLink() {
  return (
    <Link
      href="/comparaisons"
      className="inline-flex items-center gap-1.5 rounded-[2px] text-[14px] text-muted hover:text-foreground"
    >
      <svg
        viewBox="0 0 12 12"
        className="size-3 fill-none stroke-current stroke-[1.6]"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M7.5 2.5 4 6l3.5 3.5" />
      </svg>
      Comparaisons
    </Link>
  );
}
