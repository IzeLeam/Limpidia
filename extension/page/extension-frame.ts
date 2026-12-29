const TOP_LAYER = "2147483647";

/** A page of the extension over the simulator: neither its styles nor its content mix with the site's. */
export function addExtensionFrame<Message>(
  { path, title, style }: { path: string; title: string; style: Partial<CSSStyleDeclaration> },
  onMessage: (message: Message) => void,
) {
  const frame = document.createElement("iframe");
  frame.src = chrome.runtime.getURL(path);
  frame.title = title;
  Object.assign(frame.style, { position: "fixed", border: "0", zIndex: TOP_LAYER, ...style });
  const { origin } = new URL(frame.src);
  window.addEventListener("message", (event: MessageEvent<Message>) => {
    if (event.origin === origin && event.source === frame.contentWindow) onMessage(event.data);
  });
  document.body.append(frame);
  return { frame, send: (message: unknown) => frame.contentWindow?.postMessage(message, origin) };
}
