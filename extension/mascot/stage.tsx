import { useLayoutEffect, useRef } from "react";

import { MascotFigure } from "@/features/mascot/components/mascot-figure";
import { type MascotCommand } from "@extension/messages";
import { sendToPage } from "@extension/send-to-page";

import { directMascot } from "./direct-mascot";

/** A clear layer over the whole simulator, which lets every click through: the mascot plays there. */
export function Stage() {
  const figure = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (!figure.current) return;
    const mascot = directMascot(figure.current);
    const onMessage = ({ source, data }: MessageEvent<MascotCommand>) => {
      if (source === window.parent) mascot.perform(data);
    };
    window.addEventListener("message", onMessage);
    sendToPage({ type: "ready" });
    return () => {
      window.removeEventListener("message", onMessage);
      mascot.stop();
    };
  }, []);

  return <MascotFigure ref={figure} roaming />;
}
