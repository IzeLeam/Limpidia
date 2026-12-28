"use client";
import { useRef, useState, type CSSProperties } from "react";

import { RevealBlock } from "@/features/landing/components/reveal";

import { BrowserSide } from "./browser-side";
import { PadlockSlider } from "./padlock-slider";
import { ServerSide } from "./server-side";
import { useDemoTaxFile } from "./use-demo-tax-file";
import { RESTING_SHARE, useEncryptionScene } from "./use-encryption-scene";

/** One tax file, two sides: readable in the browser, encrypted on the server. The padlock slides between them. */
export function EncryptionDemo() {
  const zone = useRef<HTMLDivElement>(null);
  const [share, setShare] = useState(RESTING_SHARE);
  const taxFile = useDemoTaxFile();
  const isDemoPlaying = useEncryptionScene(zone, share, setShare, taxFile);

  return (
    <RevealBlock
      ref={zone}
      // Both sides share the height of a line, so that they face each other
      className="relative rounded-[3px] border border-bronze/55 [--row-height:5.5rem] [--side-padding:clamp(1.25rem,3vw,2.5rem)] md:[--row-height:clamp(3.5rem,8vh,4.5rem)]"
      style={{ "--share": share / 100 } as CSSProperties}
    >
      <ServerSide ciphertexts={taxFile.ciphertexts} />
      <BrowserSide
        values={taxFile.values}
        lastSave={taxFile.lastSave}
        isAnnounced={!isDemoPlaying}
        onChange={taxFile.changeBy}
        onKeyboardFocus={() => setShare((current) => Math.max(current, RESTING_SHARE))}
      />
      <PadlockSlider share={share} onChange={setShare} />
    </RevealBlock>
  );
}
