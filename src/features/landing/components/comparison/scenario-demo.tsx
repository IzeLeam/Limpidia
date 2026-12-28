"use client";
import { useMemo, useRef, useState } from "react";

import { estimateIdeas, taxWithIdeas, type IdeaId } from "@/features/landing/scenario-ideas";
import { useScene } from "@/features/landing/scene";

import { IdeaList } from "./idea-list";
import { TaxBars } from "./tax-bars";

const DEMO_SEQUENCE: IdeaId[] = ["donation", "expenses", "bonus", "rent", "donation"];

/** Ideas to tick, and what they change together on the tax. */
export function ScenarioDemo() {
  const zone = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<IdeaId[]>(["donation"]);
  const { baseTax, ideas, highestTax } = useMemo(() => estimateIdeas(), []);
  const newTax = useMemo(() => taxWithIdeas(selected), [selected]);

  const toggle = (id: IdeaId) =>
    setSelected((current) =>
      current.includes(id) ? current.filter((other) => other !== id) : [...current, id],
    );

  const isDemoPlaying = useScene(zone, async (actor) => {
    setSelected([]);
    await actor.wait(300);
    for (const id of DEMO_SEQUENCE) {
      const idea = `[data-demo="${id}"]`;
      await actor.goTo(`${idea} [data-demo="checkbox"]`);
      actor.press(idea);
      toggle(id);
      await actor.wait(400);
      actor.stroll('[data-demo="new-tax"]');
      await actor.wait(1900);
    }
    await actor.wait(3000);
  });

  return (
    <div
      ref={zone}
      className="grid items-center gap-x-[clamp(3rem,7vw,7rem)] gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"
    >
      <IdeaList ideas={ideas} selected={selected} onToggle={toggle} />
      <TaxBars
        currentTax={baseTax}
        newTax={newTax}
        highestTax={highestTax}
        isAnnounced={!isDemoPlaying}
      />
    </div>
  );
}
