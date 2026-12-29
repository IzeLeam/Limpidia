import { useEffect, useRef } from "react";

import { sendToPage } from "@extension/send-to-page";

/** The frame takes the height of its content, which changes with the messages. */
export function useFrameHeight() {
  const content = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = content.current;
    if (!element) return;
    const observer = new ResizeObserver(() =>
      sendToPage({ type: "resize", height: element.offsetHeight }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return content;
}
