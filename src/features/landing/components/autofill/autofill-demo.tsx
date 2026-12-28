"use client";
import { useRef, useState } from "react";

import { RevealBlock } from "@/features/landing/components/reveal";
import { useScene } from "@/features/landing/scene";

import { BrowserChrome } from "./browser-chrome";
import { ExtensionPanel } from "./extension-panel";
import { TaxSitePage } from "./tax-site-page";
import { AUTOFILL_MS, useAutofill } from "./use-autofill";

/** The extension to come, in a drawn browser: the member clicks, the boxes fill in by themselves. */
export function AutofillDemo() {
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
    await actor.goTo('[data-demo="next-page"]');
    actor.press();
    await actor.wait(500);
    actor.stroll('[data-demo="childcare"]');
    await actor.wait(5000);
  });

  return (
    <RevealBlock
      ref={zone}
      className="overflow-clip rounded-[12px] border border-field-border bg-surface text-[0.9375rem] [--browser-chrome:color-mix(in_srgb,var(--foreground)_9%,var(--background))]"
    >
      <BrowserChrome
        isPanelOpen={isPanelOpen}
        onTogglePanel={() => setPanelOpen((isOpen) => !isOpen)}
      />
      <div className="relative max-[900px]:flex max-[900px]:flex-col-reverse">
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
