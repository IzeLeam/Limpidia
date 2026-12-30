"use client";
import { useRef, useState } from "react";

import { RevealBlock } from "@/features/landing/components/reveal";
import { useScene } from "@/features/landing/scene";

import { BrowserChrome } from "./browser-chrome";
import { ExtensionPanel } from "./extension-panel";
import { TaxSitePage } from "./tax-site-page";
import { AUTOFILL_MS, useAutofill } from "./use-autofill";

/**
 * The extension, in a drawn browser: the member clicks, the boxes fill in by themselves. It adapts to the room it is given.
 * `isCompact`: only the boxes and the panel, side by side as soon as they fit.
 */
export function AutofillDemo({ isCompact }: { isCompact?: boolean }) {
  const zone = useRef<HTMLDivElement>(null);
  const [isPanelOpen, setPanelOpen] = useState(true);
  const { filledCount, isRunning, start, clear } = useAutofill();

  useScene(zone, async (actor) => {
    clear();
    setPanelOpen(false);
    await actor.wait(500);
    await actor.goTo('[data-demo="extension"]');
    actor.press();
    setPanelOpen(true);
    await actor.wait(700);
    await actor.goTo('[data-demo="extension-panel"] button');
    actor.press();
    start();
    await actor.wait(500);
    // It has done its part: it watches the page fill in
    actor.stroll('[data-demo="children"]');
    await actor.wait(AUTOFILL_MS + 600);
    if (isCompact) {
      actor.hop();
      return actor.wait(4000);
    }
    await actor.goTo('[data-demo="next-page"]');
    actor.press();
    await actor.wait(500);
    actor.stroll('[data-demo="childcare"]');
    await actor.wait(5000);
  });

  return (
    <RevealBlock
      ref={zone}
      data-compact={isCompact || undefined}
      className="group/demo @container overflow-clip rounded-lg border border-field-border bg-surface text-base [--browser-chrome:color-mix(in_srgb,var(--foreground)_9%,var(--background))] [--site-blue:#46607f]"
    >
      <BrowserChrome
        isPanelOpen={isPanelOpen}
        onTogglePanel={() => setPanelOpen((isOpen) => !isOpen)}
      />
      <div className="relative @max-4xl:flex @max-4xl:flex-col-reverse group-data-compact/demo:@xl:block">
        <TaxSitePage filledCount={filledCount} isFilling={isRunning} />
        <ExtensionPanel
          isOpen={isPanelOpen}
          filledCount={filledCount}
          isFilling={isRunning}
          onFill={start}
          onClear={clear}
        />
      </div>
    </RevealBlock>
  );
}
