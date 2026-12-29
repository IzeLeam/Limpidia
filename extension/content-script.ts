import { type AutofillRequest, type CardMessage, TOGGLE_CARD } from "./messages";
import { fillForm } from "./simulator/simulator-form";
import { recognizePage, type SimulatorPage } from "./simulator/simulator-page";

/** The card is a page of the extension in a frame: neither its styles nor its content mix with the simulator's. */
function createCardFrame({ isSimplified, taxYear }: SimulatorPage) {
  const frame = document.createElement("iframe");
  const parameters = new URLSearchParams({ taxYear, ...(isSimplified && { simplified: "" }) });
  frame.src = chrome.runtime.getURL(`card.html?${parameters}`);
  frame.title = "Limpidia";
  Object.assign(frame.style, {
    position: "fixed",
    top: "16px",
    right: "16px",
    width: "320px",
    maxWidth: "calc(100vw - 32px)",
    height: "0",
    border: "0",
    zIndex: "2147483647",
  });
  return frame;
}

const page = recognizePage(location.pathname);

if (page) {
  const frame = createCardFrame(page);
  const cardOrigin = new URL(frame.src).origin;
  document.body.append(frame);

  window.addEventListener("message", ({ origin, source, data }: MessageEvent<CardMessage>) => {
    if (origin !== cardOrigin || source !== frame.contentWindow) return;
    if (data.type === "resize") frame.style.height = `${data.height}px`;
    else frame.style.display = "none";
  });

  chrome.runtime.onMessage.addListener((message) => {
    if (message !== TOGGLE_CARD) return;
    frame.style.display = frame.style.display === "none" ? "" : "none";
  });

  chrome.runtime.onConnect.addListener((port) => {
    port.onMessage.addListener((request: AutofillRequest) =>
      fillForm(request, (update) => port.postMessage(update)),
    );
  });
}
