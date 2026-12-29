import { useEffect, useRef } from "react";

import { sendToPage } from "@extension/send-to-page";

/**
 * The card stretches to the height of its content, which changes with the messages. Its frame must hold the taller of
 * the two heights meanwhile, or it would cut the card.
 */
export function useSmoothHeight() {
  const card = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const [outer, inner] = [card.current, content.current];
    if (!outer || !inner) return;
    const observer = new ResizeObserver(() => {
      const borders = outer.offsetHeight - outer.clientHeight;
      const target = inner.offsetHeight + borders;
      outer.style.height = `${target}px`;
      const height = outer.offsetHeight;
      sendToPage({ type: "resize", height, frameHeight: Math.max(height, target) });
    });
    // The content gives the target, the card each step on the way there
    observer.observe(inner);
    observer.observe(outer);
    return () => observer.disconnect();
  }, []);

  return { card, content };
}
