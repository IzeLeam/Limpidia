"use client";
import { useRef } from "react";

import { useScene } from "@/features/landing/scene";
import { GetStartedLink } from "@/features/navigation/components/get-started-link";

export function FinalCall({ isSignUpOpen }: { isSignUpOpen: boolean }) {
  const zone = useRef<HTMLDivElement>(null);
  useScene(
    zone,
    async (actor) => {
      await actor.goTo('[data-demo="start"]', [0.5, 1.55]); // under the button
      actor.hop();
      await actor.wait(600);
      actor.stroll('[data-demo="start"]');
      await actor.wait(5000);
    },
    { onInk: true },
  );
  return (
    <div ref={zone} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 text-sage">
      <span data-demo="start" className="flex">
        <GetStartedLink
          isOpen={isSignUpOpen}
          className="h-12 border-ivory bg-ivory px-7 text-base text-ink hover:border-sage hover:bg-sage"
        >
          Calculer mon impôt
        </GetStartedLink>
      </span>
      <span>
        {isSignUpOpen
          ? "Dossier et calcul gratuits."
          : "Dossier et calcul gratuits, sur invitation."}
      </span>
    </div>
  );
}
