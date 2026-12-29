"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { useCooldown } from "@/features/auth/components/use-cooldown";
import { type TaxFileMessage } from "@/features/autofill/extension-message";
import { sendToExtension } from "@/features/autofill/send-to-extension";
import { CheckMark } from "@/features/landing/components/check-mark";

/** Long enough to read that the sign-in worked: a tab that closes at once looks suspicious. */
const RETURN_SECONDS = 3;

/** At the end of a sign-in asked by the extension: leads back to the simulator, by itself or on a click. */
export function ReturnToSimulator({
  message,
  onAnswer,
}: {
  message: TaxFileMessage;
  /** False when the extension no longer waits for this page. */
  onAnswer: (isReceived: boolean) => void;
}) {
  const router = useRouter();
  const [secondsLeft] = useCooldown(RETURN_SECONDS);
  const [hasClicked, setHasClicked] = useState(false);
  const [keepsTabOpen, setKeepsTabOpen] = useState(false);
  const isLeaving = hasClicked || secondsLeft === 0;

  useEffect(() => {
    if (!isLeaving) return;
    void sendToExtension({ ...message, keepsTabOpen }).then((isReceived) => {
      // A tab that stays open is more useful on the tax file than on this page
      if (isReceived) router.replace("/dossier");
      onAnswer(isReceived);
    });
  }, [isLeaving, keepsTabOpen, message, onAnswer, router]);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-8 py-16 text-center">
      <div>
        <h1 className="heading text-4xl lg:text-5xl">Vous êtes connecté</h1>
        <p className="mt-3 text-lg text-muted tabular-nums">
          {isLeaving ? "Retour au simulateur…" : `Retour au simulateur dans ${secondsLeft}…`}
        </p>
      </div>
      <label className="group flex cursor-pointer items-center gap-3">
        <span className="relative grid size-6 flex-none place-items-center">
          <input
            type="checkbox"
            className="absolute inset-0 cursor-pointer appearance-none rounded border-2 border-field-border bg-field transition-colors duration-150 group-hover:border-foreground checked:border-primary checked:bg-primary"
            checked={keepsTabOpen}
            disabled={isLeaving}
            onChange={(event) => setKeepsTabOpen(event.target.checked)}
          />
          <CheckMark
            isDrawn={keepsTabOpen}
            className="pointer-events-none relative w-4 stroke-on-primary transition-[stroke-dashoffset] duration-250 ease-out"
          />
        </span>
        Garder Limpidia ouvert
      </label>
      <Button variant="primary" disabled={isLeaving} onClick={() => setHasClicked(true)}>
        Retourner au simulateur
      </Button>
    </div>
  );
}
