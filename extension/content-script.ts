import { type AutofillRequest, TOGGLE_CARD } from "./messages";
import { createOverlay } from "./page/overlay";
import { fillForm } from "./simulator/simulator-form";
import { recognizePage } from "./simulator/simulator-page";

const page = recognizePage(location.pathname);

if (page) {
  const overlay = createOverlay(page);

  chrome.runtime.onMessage.addListener((message) => {
    if (message === TOGGLE_CARD) overlay.toggle();
  });

  chrome.runtime.onConnect.addListener((port) => {
    port.onMessage.addListener((request: AutofillRequest) =>
      fillForm(request, overlay, (update) => port.postMessage(update)),
    );
  });
}
